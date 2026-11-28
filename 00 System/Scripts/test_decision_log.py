import importlib.util
import io
import json
import os
import subprocess
import sys
import time
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).with_name('decision_log.py')
spec = importlib.util.spec_from_file_location('decision_log', SCRIPT)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class DecisionLogTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for name in ('STATE', 'PROJECTS_DIR', 'PLANS_DIR', 'TASKS_DIR'):
            p = self.root / name
            p.mkdir()
            edit = patch.object(m, name, p)
            edit.start()
            self.addCleanup(edit.stop)
        for name, content in [('LOG', '# Log\n- 2026-11-16 22:09 | [[Amazon GTM Management]] | Claude | FACT | Existing verified fact. | source\n'), ('RULES', 'Only verified facts.')]:
            p = self.root / (name + '.md')
            p.write_text(content, encoding='utf-8')
            edit = patch.object(m, name, p)
            edit.start()
            self.addCleanup(edit.stop)
        (m.PROJECTS_DIR / 'Amazon GTM Management.md').touch()
        self.transcript = self.root / 'synthetic.jsonl'
        self.transcript.write_text(json.dumps({'type':'user','message':{'content':'Approved synthetic test.'}})+'\n', encoding='utf-8')
        self.before = m.LOG.read_bytes()

    def run_worker(self, output):
        p = self.root / 'payload.json'
        p.write_text(json.dumps({'session_id':'synthetic','transcript_path':str(self.transcript)}))
        with patch.object(m, 'ask_model', return_value=output):
            m.worker(p, 'claude')

    def test_short_turn_is_recorded_and_original_bytes_preserved(self):
        self.run_worker('Amazon GTM Management | DECISION | Approved synthetic test. | fixture')
        self.assertTrue(m.LOG.read_bytes().startswith(self.before))
        self.assertIn('Approved synthetic test.', m.LOG.read_text())
        self.assertEqual(len(list(m.STATE.glob('*.json'))), 1)

    def test_invalid_output_never_advances_cursor(self):
        with self.assertRaises(ValueError):
            self.run_worker('Sorry, failed extraction')
        self.assertEqual(list(m.STATE.glob('*.json')), [])
        self.assertEqual(m.LOG.read_bytes(), self.before)

    def test_extraction_failure_never_advances_cursor(self):
        payload = self.root / 'payload.json'
        payload.write_text(json.dumps({'session_id':'fixture','transcript_path':str(self.transcript)}))
        with patch.object(m, 'ask_model', side_effect=RuntimeError('Synthetic extraction failure')):
            with self.assertRaises(RuntimeError):
                m.worker(payload, 'claude')
        self.assertEqual(list(m.STATE.glob('*.json')), [])
        self.assertEqual(m.LOG.read_bytes(), self.before)

    def test_codex_reader_ignores_tools_and_reads_synthetic_user_text(self):
        turn=m.codex_turn({'type':'response_item','payload':{'type':'message','role':'user','content':[{'type':'input_text','text':'Synthetic approval.'}]}})
        self.assertEqual(turn, ('user', 'Synthetic approval.'))
        self.assertIsNone(m.codex_turn({'type':'response_item','payload':{'type':'function_call','name':'ignored'}}))

    def test_configured_session_start_command_executes_without_extraction(self):
        settings_path=SCRIPT.parents[2] / '.claude' / 'settings.json'
        settings=json.loads(settings_path.read_text())
        hooks=settings['hooks']
        stop=next(h for group in hooks['Stop'] for h in group['hooks'] if 'decision_log.py' in h['command'])
        self.assertTrue(stop['async'])
        command=next(h['command'] for group in hooks['SessionStart'] for h in group['hooks'] if 'decision_log.py' in h['command'])
        env={k:v for k,v in os.environ.items() if k != m.GUARD}
        result=subprocess.run(command, shell=True, capture_output=True, env=env, timeout=10)
        self.assertEqual(result.returncode,0,result.stderr.decode())
        self.assertIn(b'Logging Rules',result.stdout)
        self.assertIn(b'unverified',result.stdout)

    def test_none_is_successful_noop(self):
        self.run_worker('NONE')
        self.assertEqual(m.LOG.read_bytes(), self.before)
        self.assertEqual(len(list(m.STATE.glob('*.json'))), 1)

    def test_dedup_existing_and_same_batch(self):
        out = 'Amazon GTM Management | FACT | Existing verified fact. | source'
        self.assertEqual(m.append_entries(out+'\n'+out), 0)
        self.assertEqual(m.LOG.read_bytes(), self.before)

    def test_mixed_invalid_batch_is_atomic(self):
        with self.assertRaises(ValueError):
            m.append_entries('Vault | FACT | Synthetic. | fixture\ninvalid')
        self.assertEqual(m.LOG.read_bytes(), self.before)

    def test_append_failure_never_advances_cursor(self):
        with patch.object(m, 'append_entries', side_effect=OSError('synthetic disk failure')):
            with self.assertRaises(OSError):
                self.run_worker('Vault | FACT | Synthetic. | fixture')
        self.assertEqual(list(m.STATE.glob('*.json')), [])

    def test_retry_after_recorded_append_deduplicates(self):
        out = 'Vault | FACT | Synthetic recorded fact. | fixture'
        m.append_entries(out)
        self.run_worker(out)
        self.assertEqual(m.LOG.read_text().count('Synthetic recorded fact.'), 1)

    def test_existing_format_parser(self):
        rows = m.parse_log(self.before.decode())
        self.assertEqual(rows[0]['project'], 'Amazon GTM Management')
        self.assertEqual(rows[0]['content'], 'Existing verified fact.')

    def test_session_start_includes_rules_and_no_promotion(self):
        with patch('sys.stdout', new_callable=io.StringIO) as out:
            m.session_start()
            self.assertIn('Logging Rules', out.getvalue())
            self.assertIn('unverified', out.getvalue())

    def test_wikilink_alias_and_pipe_are_preserved(self):
        m.append_entries('Vault | OUTPUT | See [[Amazon GTM Management|Amazon]] and `a|b`. | fixture')
        self.assertIn('[[Amazon GTM Management|Amazon]] and `a|b`.', m.LOG.read_text())

    def test_incomplete_record_waits_and_malformed_record_fails(self):
        with self.transcript.open('ab') as f:
            f.write(b'{"type":')
        delta, offset = m.read_delta(self.transcript, 0, 'claude')
        self.assertIn('Approved synthetic', delta)
        self.assertLess(offset, self.transcript.stat().st_size)
        with self.transcript.open('ab') as f:
            f.write(b'broken}\n')
        with self.assertRaises(ValueError):
            m.read_delta(self.transcript, offset, 'claude')

    def test_background_launcher(self):
        with patch('sys.stdin', io.TextIOWrapper(io.BytesIO(b'{"session_id":"fixture"}'))), patch.object(m.subprocess, 'Popen') as launch:
            m.hook('claude')
        args, kwargs = launch.call_args
        self.assertIn('--worker', args[0])
        self.assertEqual(kwargs['stdin'], m.subprocess.DEVNULL)
        self.assertEqual(kwargs['env'][m.GUARD], '1')

    def test_large_delta_not_silently_truncated(self):
        self.transcript.write_text(json.dumps({'type':'user','message':{'content':'FIRST '+ 'x'*22000 +' LAST'}})+'\n')
        delta, offset = m.read_delta(self.transcript, None, 'claude')
        self.assertIn('FIRST', delta)
        self.assertIn('LAST', delta)
        self.assertEqual(offset, self.transcript.stat().st_size)

    def test_model_child_hooks_and_tools_disabled(self):
        result = subprocess.CompletedProcess([], 0, b"NONE", b"")
        with patch.object(m.shutil, 'which', return_value='synthetic-claude'), patch.object(m.subprocess, 'run', return_value=result) as call:
            self.assertEqual(m.ask_model('Synthetic test only'), 'NONE')
        args, kwargs = call.call_args
        self.assertEqual(kwargs['env'][m.GUARD], '1')
        self.assertEqual(args[0][-2:], ['--tools', ''])
        self.assertTrue(json.loads((m.STATE / 'child-settings.json').read_text())['disableAllHooks'])

    def test_os_lock_serializes_distinct_processes(self):
        marker = self.root / 'acquired'
        code = ("import importlib.util; from pathlib import Path; "
                f"spec=importlib.util.spec_from_file_location('log', {str(SCRIPT)!r}); "
                "module=importlib.util.module_from_spec(spec); spec.loader.exec_module(module); "
                f"module.STATE=Path({str(m.STATE)!r}); "
                f"\nwith module.recording_lock(): Path({str(marker)!r}).touch()")
        with m.recording_lock():
            child = subprocess.Popen([sys.executable, '-I', '-c', code], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            try:
                time.sleep(0.4)
                self.assertIsNone(child.poll())
                self.assertFalse(marker.exists())
            except BaseException:
                child.kill()
                child.communicate()
                raise
        stdout, stderr = child.communicate(timeout=10)
        self.assertEqual(child.returncode, 0, stderr.decode())
        self.assertTrue(marker.exists())

    def test_real_detached_launch_with_mocked_extraction_and_recursion_guard(self):
        # Run the real launcher and worker entrypoint from an isolated copy.
        # Replace the extraction function in the copy: no CLI/model can be called.
        script = self.root / '00 System' / 'Scripts' / 'decision_log.py'
        script.parent.mkdir(parents=True)
        source = SCRIPT.read_text(encoding='utf-8')
        a, b = source.index('def ask_model('), source.index('def append_entries(')
        source = source[:a] + "def ask_model(prompt):\n    time.sleep(0.3)\n    return 'Vault | FACT | Detached synthetic fixture. | fixture'\n\n\n" + source[b:]
        source = source.replace('STATE = Path.home() / ".claude" / "decision-log"', f'STATE = Path({str(m.STATE)!r})')
        script.write_text(source, encoding='utf-8')
        context = self.root / '00 System' / 'Agent Context'
        context.mkdir(parents=True)
        log = context / 'Decision Log.md'
        log.write_text('# Synthetic fixture\n')
        (context / 'Logging Rules.md').write_text('Synthetic test rules.')
        payload = json.dumps({'session_id':'parallel-fixture','transcript_path':str(self.transcript)})
        children = [subprocess.Popen([sys.executable, '-I', str(script), '--agent', 'claude'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env={k:v for k,v in os.environ.items() if k != m.GUARD}) for _ in range(2)]
        for child in children:
            stdout, stderr = child.communicate(payload.encode(), timeout=10)
            self.assertEqual(child.returncode, 0, stderr.decode())
            self.assertEqual(stdout, b'')
        deadline = time.monotonic() + 10
        while time.monotonic() < deadline and not list(m.STATE.glob('claude-*.json')):
            time.sleep(0.1)
        # Acquire after both queued workers: all state/log writes have completed.
        with m.recording_lock():
            self.assertEqual(log.read_text().count('Detached synthetic fixture.'), 1)
            self.assertEqual(len(list(m.STATE.glob('claude-*.json'))), 1)
        before = log.read_bytes()
        result = subprocess.run([sys.executable, '-I', str(script), '--agent', 'claude'], input=payload.encode(), capture_output=True, env={**os.environ, m.GUARD:'1'}, timeout=10)
        self.assertEqual(result.returncode, 0)
        self.assertEqual(log.read_bytes(), before)
        self.assertFalse(list(m.STATE.glob('payload-*.json')))

if __name__ == '__main__':
    unittest.main()
