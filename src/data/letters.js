/**
 * 内置示例信件与叶片定义。
 * 如需替换示例：修改本文件导出的 SAMPLE_LETTERS 即可；字段结构见 lib/share.js 的 validateLetter。
 * 注意：示例文案均为原创，未引用任何第三方站点文本。
 */

export const LEAF_TYPES = [
  {
    id: 'maple',
    name: '丹枫',
    fill: '#c9553c',
    fillSoft: '#e88a72',
    vein: '#8f2f20',
    accent: '#b4452f',
    shape: 'maple'
  },
  {
    id: 'oak',
    name: '橡叶',
    fill: '#b9823c',
    fillSoft: '#d9b072',
    vein: '#7c5422',
    accent: '#a3702f',
    shape: 'oak'
  },
  {
    id: 'birch',
    name: '桦叶',
    fill: '#d9b44a',
    fillSoft: '#ecd98f',
    vein: '#9c7c22',
    accent: '#c49f38',
    shape: 'birch'
  },
  {
    id: 'willow',
    name: '柳叶',
    fill: '#6f9a55',
    fillSoft: '#a6c98c',
    vein: '#456832',
    accent: '#5f8a48',
    shape: 'willow'
  },
  {
    id: 'ginkgo',
    name: '银杏',
    fill: '#e3c64a',
    fillSoft: '#f1e08f',
    vein: '#a98f22',
    accent: '#cfb036',
    shape: 'ginkgo'
  }
]

export function getLeafById(id) {
  return LEAF_TYPES.find((leaf) => leaf.id === id) || LEAF_TYPES[4]
}

/** 示例信件：photo 字段不进入分享链接，仅在本地预览时使用。 */
export const SAMPLE_LETTERS = [
  {
    v: 1,
    to: '山间的旧友',
    from: '叶落',
    leaf: 'ginkgo',
    body: '去年我们一起走过的那条小路，银杏又黄了。风一过，叶子像小扇子一样落满石阶。想起你说要在秋天回信，我便把这片叶子夹进信里，替我先去看看你。',
    createdAt: 1734000000000
  },
  {
    v: 1,
    to: '书桌前的你',
    from: '晚风',
    leaf: 'maple',
    body: '最近夜里有点凉，记得添一件外衣。那些没说出口的话，就交给这片丹枫吧：愿你忙完手头的事，能留出一个傍晚，慢慢读完这封信。',
    createdAt: 1734000100000
  },
  {
    v: 1,
    to: '远方的家人',
    from: '檐下',
    leaf: 'willow',
    body: '院子里的柳树还留着最后一层青绿。我把日子里的小事一件件记下：晨雾、粥香、窗台上的盆栽。等下一个长假，我就回去坐坐，听你们讲讲邻里的近况。',
    createdAt: 1734000200000
  }
]
