---
type: reference
status: active
date: 2026-11-24
tags: [reference, terminology, psi, amazon]
source: "PSI Support Doc.txt (verbatim below, unedited)"
---
# PSI Terminology - SO, SI & Inventory

PSI = Purchase-Sell-Inventory (see [[5T Group Handover - Brief, Terminology & Summary Format]]). Exports: `AMZ\Amazon GTM Management\進銷存管理\data\raw\`.

## How the Y25W1-Y26W47 exports map to these terms (observed 2026-11-24)
- Grain: one row = SKU x PSI Type, weeks as columns (2025W01 to 2026W47), Germany only, 13 SKUs. Measures are units, no amounts, no ASIN (Item Code only in the `Shipment SO1` file).
- `PSI Type` rows present: Sell In, Sell Out, Inventory, Inventory1, DOS (others are all zero). Inventory and DOS are snapshots, never sum them across weeks.
- `SO(1)` file is identical to `Shipment SO1` apart from the Item Code column. `SO(3)` and `SO(TTL)` differ by under 7% of cells. `TTL` is NOT the sum of the others; treat it as a re-extract (TTL is meant for revenue deferral).
- Sell In is identical across all four files (134,400 units); Sell Out is 108,550 to 108,594.

## Source text (verbatim)

报表名称：直接渠道伙伴PSI趋势报表说明：多维度分析报表，分析地区部/代表处/国家+产品层面上直接交易渠道伙伴往下的全渠道进销存整体情况数据查询范围：2023--至今的所有产品的进销存数据(剔除非商用机,以及2024年至今基于国家+型号未发货的产品)指标说明：
指标名称
指标说明
对应明细报表
数据来源
Shipment	从华为供应供应链发往签约渠道伙伴或有库存管理诉求单元的成品级货物数量。
1.2B交易：供应链向渠道伙伴的发货数；
2.2C交易：供应链向前置库存管理单元（电商仓/自管店/直营店/中资伙伴等）的发/囤货数。	Sell In明细，选择shipment口径。	供应链
Sell In	指华为销售到直接交易伙伴的到货数量：
1.2B交易：中国以POD签收，海外以ATA，没有ATA的以收入trigger time为准；
2.2C交易：以发货给消费者且签收的数量；
3.中资交易：中资给到最终渠道伙伴的出库数；
4.生态产品：生态国包上报入库数。	Sell In明细，选择Sell In口径。	1.供应链
2.iDeal 2C
3.中资对接
4.生态国包对接
Sell Thru	指直接分销商向下级客户的分销，分以下3种场景：
1.ST-1指直接分销商向下的出货合计，含国包直发零售商的ST-Retailer和直发间接分销商的ST-KW；
2.ST-Retailer指渠道环节里的所有分销商向末端零售商的出货合计；
3.ST-Province指直接分销商向省里的ST-1分销和Province in分货。	1.Sell Thru明细；
2.ST-1为Sell Thru（Wholesaler）下的KW和
Sell Thru（Retailer）的ST-1之和；
3.ST-Retailer为Sell Thru（Retailer）明细；
4.ST-Province为 Purchase（Rep.Office)明细。	分销商对接
*Sell Thru	指分销商对接的ITEM级分销数据	明细报表 > Sell Thru明细 > 分销商ITEM级明细	分销商ITEM级数据对接
Sell Out	指零售端销售到最终消费者手中的过程，分以下几种类型，前台报表展示为（SO(1)/SO(TTL)/SO(3)）：
1.SO(1):通过技术手段在云端侧获取产品销售数据，基于SI匹配得出的SO；
2.SO(2):针对无需承担渠道库存责任，等同于销售给最终用户,以弥补SO（1）获取不足的情况的销量补录情况(前台不展示)；
3.SO(TTL):主要应用于收入递延场景：
(1)手机/平板/PC/穿戴：SO(1)和SO (2)按“先到先得、合并去重”形成的销售数据(2022年以前）+ 基于当前能获取到的SO全部手段，将所有SO进行整合后得到汇总数据。含7个来源SO(1)/SO(2)-补录/SO(iSRP)-体验店/SO(iRetail)-RP上报/SO(KA)-KA 对接/SO(政企)-政企上报/SO(Vmall)-2C（2022年之后）
(2)耳机/2合1平板：海外按国家自主上报，国内按SOTTL
(3)显示器：按国家自主上报（全球）
4.SO(3)：为弥补部分产品SO(1)获取不足，针对不同产品的SO进行综合汇总：
(1)规则如下：
规则A：基于当前能获取到的SO全部手段，将所有SO进行整合后得到汇总数据。含7个来源SO(1)-技术获取/SO(2)-补录/SO(iSRP)-体验店/SO(iRetail)-RP上报/SO(KA)-KA对接/SO(政企)-政企上报/SO(Vmall)-2C订单售出；
规则B：特定国家+品类LV3+客户取SO(KA)-KA对接ITEM级数据。
(2)结果为：
规则A+规则B	1.Sell Out明细 > 匹配Sell In
2.Sell Out明细 > SOTTL明细
3.Sell Out明细 > SO3明细	SO(1)-云
SO(2)-补录
SO(TTL)-整合
SO(3)-整合
*Sell Out	指直接渠道零售商的对接上报售出	Sell Out明细 > Sell Out来自渠道伙伴	SO(Report)-KA对接
Inventory	指直接渠道伙伴及以下的全渠道库存，此库存可能存在于直接渠道伙伴自身到间接零售商中的任意一渠道环节中：
1.计算公式：Inventory=SI-SO，全渠道Inventory的定义与Shipment、SI以及SO的定义密切相关；
2.在SO(1)下的全渠道Inventory不支持库存初始化，SO(3)下的全渠道Inventory支持到国家+直接渠道伙伴的库存初始化。
系统计算逻辑数据	
DOS	指直接渠道伙伴及以下的全渠道库存周转，计算公式：DOS=当前inventory/28天的平均SO。	系统计算逻辑数据	
Inventory1	指直接渠道伙伴库存，计算公式：Inventory1=SI-ST，具体含义与ST的定义相关：
1.ST=ST-1，Inventory1为直接分销商自身的渠道库存，支持库存初始化；
2.ST=ST-Retailer，Inventory1为分销商（含直接分销商+间接分销商）渠道库存；
3.ST=ST-Province，Inventory1为分销商总仓库存；
4.Retailer类的inventory1=inventory。	系统计算逻辑数据	
*Inventory1	指直接渠道伙伴对接上报的库存，inventory和inventory1都是逻辑计算库存，而*inventory1为直接合作伙伴上报的实际库存。	对接渠道伙伴库存	分销商/零售商对接
DOS1	指直接渠道伙伴自身的库存周转，计算公式：DOS1=当前inventory1/28天的平均ST。	系统计算逻辑数据	
Member Activation	SO1激活量中，会使用华为会员登录的数量	系统计算逻辑数据	
Inventory(活库存)	活库存：选择不同的库龄场景（4M/6M/12M），剔除超库龄没有产生SO3的死库存，只保留在库龄范围内还没有产生SO3的有效库存，称之为活库存
4M: 在Sell In日期＜120天，且没有产生SO3的库存数据
6M: 在Sell In日期＜180天，且没有产生SO3的库存数据
12M: 在Sell In日期＜360天，且没有产生SO3的库存数据

只有SO(3)选择4M,6M,12M场景下，才会展示该指标	系统计算逻辑数据	
DOS(活库存/SO3)	指直接渠道伙伴的活库存基于SO3的周转，计算公式：DOS(活库存/SO3)=当前Inventory(活库存)/28天的平均SO(3)	系统计算逻辑数据	
DOS(活库存/SO1)	指直接渠道伙伴的活库存基于SO1的周转，计算公式：DOS(活库存/SO1)=当前Inventory(活库存)/28天的平均SO(1)	系统计算逻辑数据	
备注：1.DOS预警说明(X代表DOS基线)：
（1）Yellow：X -60 < DOS < = X - 30 or X < DOS < = X +30
（2）Red：DOS< = X-60 or X + 30 < DOS < = X + 60
（3）Black：DOS > x + 60
2.右上角的Remove选框用于报表展示列进行选择，左下角的Advanced Search用于对报表内容进行筛选。
