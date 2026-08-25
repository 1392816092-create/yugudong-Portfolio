export type GalleryItem = {
  src: string
  label: string
}

export type PortfolioProject = {
  slug: string
  title: string
  category: string
  format: string
  year: string
  synopsis: string
  cover: string
  trailer: string
  watchUrl?: string
  role?: string
  tools?: string
  notes?: string
  managed?: boolean
  createdAt?: string
  updatedAt?: string
  stills: GalleryItem[]
  characters: GalleryItem[]
  scenes: GalleryItem[]
}

const asset = (slug: string, group: string, index: number) =>
  `/assets/projects/${slug}/${group}/${String(index).padStart(2, "0")}.jpg`

const gallery = (slug: string, group: string, labels: string[]) =>
  labels.map((label, index) => ({
    src: asset(slug, group, index + 1),
    label,
  }))

const trailer = (folder: string) =>
  typeof window !== "undefined" && window.location.protocol === "file:"
    ? `../../${folder}/trailer.mp4`
    : `/media/${encodeURIComponent(folder)}/trailer.mp4`

export const projects: PortfolioProject[] = [
  {
    slug: "reform-world",
    title: "穿书后不做甜妹，带冷面域主革新书中世界",
    category: "穿越 · 科幻",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/reform-world/cover.jpg",
    trailer: trailer("穿书后不做甜妹，带冷面域主革新书中世界"),
    watchUrl:
      "https://www.douyin.com/jingxuan/search/%E7%A9%BF%E4%B9%A6%E5%90%8E%E4%B8%8D%E5%81%9A%E7%94%9C%E5%A6%B9?aid=186a7c97-6c55-4610-9458-7e428b2430fa&type=general",
    synopsis:
      "工科男夏天穿越进霸总甜宠小说，成了柔弱女主。系统要求他攻略男主顾夜寒赚取100万攻略值，才能回家并解锁修仙奖励。夏天不按套路出牌，用聊三国、撸烧烤的方式与顾夜寒结交，竟被引为知己。随着交往深入，夏天发现世界被“天穹议会”用精神奶嘴和科技垄断控制。顾夜寒竟是一位隐藏的“同志”，试图从内部改变世界。两人联手创立“火种源科技公司”，表面开发VR游戏《第二人生：凡人》，实则用修仙世界设定让玩家亲身体验阶级压迫，在游戏中觉醒反抗意识。面对天穹议会的打压，夏天成功突破灵气技术实现自我造血。当攻略值达到解锁“原始世界真相”的条件时，夏天最终选择放弃回家，留在这个世界继续革命事业。",
    stills: gallery("reform-world", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("reform-world", "characters", ["顾夜寒", "夏天", "宋若雪"]),
    scenes: gallery("reform-world", "scenes", ["顾氏集团", "火种工厂 · 作战室", "夏家别墅"]),
  },
  {
    slug: "dayin",
    title: "大胤狂婿",
    category: "古装 · 权谋",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/dayin/cover.jpg",
    trailer: trailer("大胤狂婿"),
    watchUrl: "https://novelquickapp.com/s/FGhqPZTXP6A/",
    synopsis:
      "大胤末年，开国皇帝萧烈为扶持孱弱皇孙，大肆清洗功臣。入赘镇国公府三年、受尽轻视的赘婿江野，在岳父苏定山被诬谋反、满门将斩之际，冒死擂响登天鼓，金殿直言朝局，又于法场揭开惊人身世——他竟是早逝太子萧昭流落民间的亲生骨肉。自此，江野凭医武双绝与过人谋略，识毒破局、反杀死士、扳倒东宫、收服镇北强藩、平息瘟疫与弑君之乱，最终被立为皇太孙。面对唾手可得的皇权，他却以医者之心整顿朝政、推行惠民新政，在治好这座江山后选择功成身退，与苏挽归隐药庐。",
    stills: gallery("dayin", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("dayin", "characters", ["江野", "苏挽", "太祖"]),
    scenes: gallery("dayin", "scenes", ["镇国公府喜堂", "金殿", "城南 · 清虚观"]),
  },
  {
    slug: "tianyuan",
    title: "天渊帝尊之这个大师兄不太正经",
    category: "玄幻 · 喜剧",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/tianyuan/cover.jpg",
    trailer: trailer("天渊帝尊之这个大师兄不太正经"),
    watchUrl: "https://novelquickapp.com/s/__nMadtj4YM/",
    synopsis:
      "太墟宗首席弟子陆小川，身负混沌大道圣体，却因体内“混沌黑洞”吞噬灵力，十年困在炼气境，只能靠“知识付费”、收挑战金、接各种活来搞钱喂养黑洞，低调自保。外人眼里他懒惰贪财，新入门的公主苍灵儿更把他当骗子。但在一次次危机中，她发现这位看似不正经的“大师兄”其实深藏不露：能点破修炼瓶颈、打败强敌，还能守护宗门。面对外部势力的不断施压，陆小川被迫一次次出手，一边继续插科打诨收灵石，一边暗中把太墟宗推向北荒巅峰。",
    stills: gallery("tianyuan", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("tianyuan", "characters", ["陆小川", "苍灵儿", "柳妖妖"]),
    scenes: gallery("tianyuan", "scenes", ["太墟宗", "演武台", "北荒秘境"]),
  },
  {
    slug: "save-her",
    title: "她不爱我，我偏要救她",
    category: "现实 · 重生",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/save-her/cover.jpg",
    trailer: trailer("她不爱我，我偏要救她"),
    watchUrl: "https://novelquickapp.com/s/NvPPpslLJMI/",
    synopsis:
      "会计苏念重生回到母亲被骗前夕。前世，母亲王秀珍偏心儿子，轻信“干儿子”周伟，把积蓄、抚恤金和老房子一步步交出去，最后落魄离世，临终仍怨苏念。重来一次，苏念明知母亲不信她、弟弟也被人利用，仍选择用合法证据阻止骗局。她查批号、流水、登记信息，联手反诈民警追出诈骗团伙资金链。最终周伟落网，部分案款追回，母亲也终于看清真相。结局没有强行和解，只剩母女在笨拙修补中继续生活。",
    stills: gallery("save-her", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("save-her", "characters", ["苏念", "王秀珍", "周伟"]),
    scenes: gallery("save-her", "scenes", ["老房子", "反诈中心", "银行大厅"]),
  },
  {
    slug: "wedding",
    title: "婚礼当天我改嫁百万摄影师",
    category: "都市 · 情感",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/wedding/cover.jpg",
    trailer: trailer("婚礼当天我改嫁百万摄影师"),
    watchUrl: "https://novelquickapp.com/s/1-g9asY6q64/",
    synopsis:
      "女主林知夏，婚礼当天被未婚夫周砚当众悔婚。周砚临时宣布要娶林晚晚，还把婚礼费用、酒店赔偿、亲戚脸面全推到林知夏身上。女主被逼到台上无法下场时，站在角落拍照的婚礼摄影师顾沉，拿着相机走上台，替她接住全场羞辱。",
    stills: gallery("wedding", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("wedding", "characters", ["顾沉", "林知夏", "林晚晚"]),
    scenes: gallery("wedding", "scenes", ["婚礼宴会厅", "摄影工作室", "城市天台"]),
  },
  {
    slug: "apocalypse",
    title: "开局天灾我囤万亿物资当统帅",
    category: "末世 · 动作",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/apocalypse/cover.jpg",
    trailer: trailer("开局天灾我囤万亿物资当统帅"),
    watchUrl: "https://novelquickapp.com/s/GEz16LziBSg/",
    synopsis:
      "2033年，超强台风将至，众人浑然不觉。重生归来的周辰，带着上一世被兄弟张力、女友苏软软背叛惨死的恨意，觉醒空间异能，倾尽家财疯狂囤积物资，将仇人尽数诱困在樱花小区。台风肆虐、极寒降临，周辰在安全屋中安稳度日，冷眼旁观仇敌在绝境中挣扎互残。极热时代，他剿匪救兵、杀伐果断，遭光明帮偷袭后暴怒复仇，血洗仇敌立威末世。预知大地震将至，周辰携伙伴与物资驾机离去，以铁血狠辣，开启横扫末日的传奇之路。",
    stills: gallery("apocalypse", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("apocalypse", "characters", ["周辰", "货车司机", "保安老孙"]),
    scenes: gallery("apocalypse", "scenes", ["樱花小区", "地下仓库", "极寒街区"]),
  },
  {
    slug: "healer-bride",
    title: "新婚当日，我以医术唤醒沉睡娇妻",
    category: "都市 · 神医",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/healer-bride/cover.jpg",
    trailer: trailer("新婚当日，我以医术唤醒沉睡娇妻"),
    watchUrl: "https://novelquickapp.com/s/1-2_b9ibAWk/",
    synopsis:
      "夏凡身怀至尊不凡血脉，不幸遭养父母刻意算计，蒙冤身陷牢狱。机缘之下，他偶遇隐世医道前辈，承袭药皇传承，修成高超医术与过人修为。归来本想安分度日，却被强行安排迎娶常年沉睡的江城女总裁韩君瑶。大婚之际夏凡以独门神针唤醒爱人，凭自身胸襟与实力，赢得江城各界名流敬重。",
    stills: gallery("healer-bride", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("healer-bride", "characters", ["夏凡", "韩君瑶", "夏乾坤"]),
    scenes: gallery("healer-bride", "scenes", ["韩家婚房", "江城医院", "药皇秘境"]),
  },
  {
    slug: "half-life-spring",
    title: "一针缝回半生春",
    category: "现实 · 温情",
    format: "AIGC 叙事短剧",
    year: "2026",
    cover: "/assets/projects/half-life-spring/cover.jpg",
    trailer: trailer("一针缝回半生春"),
    watchUrl: "https://novelquickapp.com/s/3jv8cZgymRw/",
    synopsis:
      "老裁缝周明山独守老巷裁缝铺，靠缝补手艺勉强度日。他因救治低血糖晕倒的退休舞蹈家沈玉兰，反被其子沈海涛诬陷偷窃金镯子。沈海涛与银龄服饰公司老板罗广福合谋，伪造授权书、买通营销号网暴周明山，企图侵占沈玉兰房产。沈玉兰清醒后，通过旧旗袍纽扣中的录音芯片向周明山求救。周明山联合社区老人、老厂同事和公益律师，一针一线拼凑证据，最终揭露骗局。真相大白后，周明山在废墟上重开裁缝铺，更名“一针缝回半生春”。那把老缝纫机重新响起，缝补的不仅是旧衣，更是被世俗偏见撕破的晚年尊严。",
    stills: gallery("half-life-spring", "stills", ["剧照 01", "剧照 02", "剧照 03"]),
    characters: gallery("half-life-spring", "characters", ["周明山", "沈玉兰", "沈海涛"]),
    scenes: gallery("half-life-spring", "scenes", ["老巷裁缝铺", "封闭式养老院", "银龄手作课堂"]),
  },
]
