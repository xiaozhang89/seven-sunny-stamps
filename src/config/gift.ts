export type SceneId = 'town' | 'tennis' | 'pingpong' | 'ride' | 'badminton' | 'dance' | 'swim' | 'climb' | 'cabin' | 'keepsake'
export type ThemeId = 'night' | 'dusk' | 'morning' | 'auto'

// 这份公开样例可以直接运行。所有网页文案都会随代码一起公开。
export const gift = {
  recipientName: 'You',
  senderName: '好天气邮局',
  postmarkDate: '25 DEC',
  cardTo: 'For You',
  title: '出门总是好天气',
  titleZh: '出门总是好天气',
  openHint: '收下今天的好天气',
  townHeading: '今天去哪儿？',
  townSub: '挑一枚邮票，跟小鹿出发',
  weekComplete: '七枚邮戳集齐了，去收明信片',

  letterGreeting: '嗨，见信好！',
  letterContent: [
    '今天早上，邮局收到一只空信封。拆开一看，里面漏出来一小块阳光。',
    '小鹿把它放进车筐，骑车绕了小镇一圈。到网球场的时候，它已经长得有网球那么大了。',
    '后来你也看见了。它越长越大，挂在了山顶上。小鹿只好把车停在坡上，坐下来晒了会儿太阳。',
    '趁它还没落山，我们裁了一小块，夹在这张明信片里。下回遇到阴天，记得拿出来晒晒。',
  ],
  letterClosing: '祝你一路晴朗！',
  letterSignature: '—— 好天气邮局',

  musicSource: 'synth' as string,
  musicVolume: 0.7,
  soundEffectsEnabled: true,
  defaultScene: 'town' as SceneId,
  defaultTheme: 'night' as ThemeId,

  postcardText: {
    title: '出门总是好天气',
    line: '从山顶剪下一小块阳光，\n寄给打开这张明信片的你。',
    footer: '好天气邮局  ·  冬日特快',
  },
  notes: {
    tennisBench: '两杯可可，一杯等你，一杯等雪人。',
    pingpongScore: '这里的规矩是，每打一个来回，两边都加一分。',
    pingpongMug: '裁判去续杯了，先自由练习。',
    rideSign: '向阳坡到了。下坡的时候，试试把铃铛摇响。',
    rideView: '前方是观景台，停车看一会儿吧。',
    rideLeaf: '一片秋天的叶子，搭上了冬天的顺风车。',
    badminton: '燕子顺路捎来一封春天的信。',
    dance: '鞋带系好了，下一首轮到你领舞！',
    swim: '小纸船漂了一下午，终于赶上了日落。',
    climb: '到顶啦！往下看，邮局只有一枚邮票那么大。',
    cabinSign: '灯亮了，炉子上的水也快开了。',
    cabinWindow: '窗外在下雪！',
    cabinMug: '捧一会儿，先把手暖热。',
    cabinPotato: '烤红薯出炉，吹凉了再吃。',
    flower: '这朵小花是邮递员在向阳坡捡到的。送给你。',
  },
}

export type GiftConfig = typeof gift
