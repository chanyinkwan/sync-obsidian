---
type: saa-reference
updated: 2026-11-10
verified: 2026-07-21
source: AWS-Certified-Solutions-Architect-Associate_Exam-Guide.pdf via NotebookLM
tags:
  - saa-c03
  - reference
---
# Exam Map

Weights verified 2026-07-21 against the official exam guide through NotebookLM, with citation.

Exam sitting: see [[SA 03 - Book AWS SAA Exam]].

## Domains and weights

| # | Domain | Weight |
|---|---|---|
| 1 | Design Secure Architectures | **30%** |
| 2 | Design Resilient Architectures | **26%** |
| 3 | Design High-Performing Architectures | **24%** |
| 4 | Design Cost-Optimized Architectures | **20%** |

Secure and Resilient together are 56% of the exam.

## Coverage detail (study notes, as of 2026-07-26)

### 1. Design Secure Architectures (30%)
- Covered: Human/customer → browser/application → AWS SDK method call → credential provider → STS temporary credential triple → SigV4-signed HTTPS request → S3 authentication → assumed-role session Principal → request context → applicable policies → Allow or Deny. STS issues credentials, the AWS SDK signs, and S3 authenticates. Policies remain on AWS and do not travel in the request.
- Covered: identity-based and resource-based policies can grant. Permissions boundaries, session policies, SCPs, and RCPs are ceilings. SCP deny-list and allow-list modes were introduced; an SCP Allow never grants. Outcome model: `grant exists ∩ every applicable ceiling permits ∩ no Explicit Deny`.
- Not yet touched in these notes: encryption at rest and in transit, KMS, VPC network security, Security Groups and NACLs.
- Evidence: [[2026-07-21 IAM, EC2 and S3 Foundations]], [[2026-07-22 Temporary Credentials, Signing and Explicit Deny Guardrails]], [[2026-07-23 Policy Evaluation Order, OU Inheritance and SCP Guardrails]], [[2026-07-24 AWS Request Path, Principal and Policy Ceilings]], [[2026-07-26 Request Signing, Authentication, and SCP Allow-List Recall]]

### 2. Design Resilient Architectures (26%)
- Not started in these notes.

### 3. Design High-Performing Architectures (24%)
- Not started in these notes.

### 4. Design Cost-Optimized Architectures (20%)
- Not started in these notes.
