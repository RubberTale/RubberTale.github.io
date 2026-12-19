// ===== 09c_tour_guide.js =====
// 3D 燕园学长语音导览系统：
//   实体北大学长沿真实 OSM 校道步行带路（南大门入园 → 西校门出园）+ 14 站 MP3 语音讲解 + 自动跟随镜头
const GUIDE_STOPS = [
  {
    id: '01_nanmen', lm: 'nanmen', title: '南校门入园',
    pos: [158.5, 892], path: [[158.5, 914], [158.5, 892]],
    lookAt: [158.5, 5.5, 900], camOff: [11, 7.0, 22],
    text: '各位同学朋友，欢迎来到北京大学！今天由我这位北大法学院老学长当一回燕园导游，咱们从南大门迈步进园，一路逛过百周年纪念讲堂、老法学楼、燕南园、静园、图书馆、理教、未名湖和博雅塔，最后从西校门光荣“毕业”！一进南门，两侧是热闹的南区学生宿舍和郁郁葱葱的林荫大道，走，咱们边走边聊！',
  },
  {
    id: '02_baijiang', lm: 'baijiang', title: '百周年纪念讲堂与三角地',
    pos: [122, 578], path: [[154, 790], [148, 680], [143.5, 585.4], [122, 578]],
    lookAt: [80, 12, 532], camOff: [21, 11.5, 11],
    text: '各位，抬头就是咱们燕园最耀眼的文化地标——百周年纪念讲堂！它由关肇邺院士主持设计、2000 年正式启用，45 度巨柱廊迎着圆形下沉喷泉，音乐会、话剧、大师讲座轮番上演，抢票手速那叫一个拼！对了，咱们脚下这一带就是当年大名鼎鼎的“三角地”，不过那排挂满海报、见证无数辩论与百团大战的实体信息栏已在 2007 年拆除，如今原址旁建起了现代化的新太阳学生中心与这片开阔广场。',
  },
  {
    id: '03_yifu_law', lm: 'yifu_law', title: '老法学楼（逸夫一楼·理科五号楼）',
    pos: [392, 514], path: [[143.5, 585.4], [185.8, 583.1], [252.0, 579.5], [248.9, 513.0], [392, 514]],
    lookAt: [426, 11, 555], camOff: [-22, 16.0, -24],
    text: '往校园东侧走，东南门里这栋带中庭的五层大楼，对我来说可太有感情了！它就是 1993 年落成的“逸夫一楼”，老北大人都叫它“老法学楼”。当年法学院学子在这里背法条、打辩论赛，灯火通明到深夜。后来 2010 年法学院搬去未名湖东岸凯原楼和陈明楼，老楼可没拆，就在东边原址改叫理科五号楼，继续发光发热！',
  },
  {
    id: '04_yannanyuan', lm: 'yannanyuan', title: '燕南园大师故居',
    pos: [-80, 456.4], path: [[391.6, 506.5], [248.9, 513.0], [247.1, 487.9], [134.8, 493.0], [132.5, 440.0], [-2.9, 442.0], [-10.8, 455.7], [-80, 456.4]],
    lookAt: [-82, 6, 482], camOff: [-14, 15.0, -16],
    text: '一路向西拐进这片虎皮石矮墙围起来的“园中之园”，就是燕南园啦！可别小看这十七栋静悄悄的小洋楼与四合院，冰心、朱光潜、马寅初、冯友兰、周培源、汤用彤都曾在这里生活治学。春天丁香缀满院墙，秋日古松迎风摇曳，走在这里，连脚步都会不自觉放轻三分。',
  },
  {
    id: '05_erti', lm: 'erti', title: '第二体育馆（二体）',
    pos: [-127, 456], path: [[-127, 456]],
    lookAt: [-127, 9, 431], camOff: [-18, 11.0, 20],
    text: '抬头看北面，这座古色古香的大屋顶体育馆就是“二体”——第二体育馆！它建于 1927 年燕京大学时期，原叫女子体育馆，又称鲍氏体育馆。青灰清水砖墙配朱红通天大柱、和玺彩画额枋与巍峨歇山灰瓦顶，简直把宫殿搬进了球场。西侧四片网球场，东侧篮球场天天上演斗牛好戏，光看就手痒！',
  },
  {
    id: '06_jingyuan', lm: 'jingyuan', title: '静园草坪与六院',
    pos: [-110, 310], path: [[-93.5, 456.6], [-96, 360], [-110, 310]],
    lookAt: [-140, 7, 290], camOff: [-26, 14.0, 34],
    text: '绕到二体北边，眼前豁然开朗——静园草坪到了！东西两侧对称排列着静园一至六院，青砖硬山小门楼优雅古朴，原是燕京大学女生宿舍，如今汇聚了人文学部的书香琴韵。每年四月，白玉兰亭亭玉立，紫藤萝从门楼上倾泻成紫色花瀑，来晚一步，长椅都被晒太阳看书的同学占满啦！',
  },
  {
    id: '07_library', lm: 'library', title: '北京大学图书馆',
    pos: [125.9, 302.0], path: [[-98.9, 240.5], [10, 232], [89.3, 226.5], [122.9, 255.1], [125.9, 302.0]],
    lookAt: [52, 16, 307], camOff: [15, 16.0, 12],
    text: '往东穿过林荫道，咱们迎来“一塔湖图”里的“图”——北京大学图书馆！东楼新馆于 1998 年百年校庆落成，与西侧 1975 年旧馆珠联璧合，浅灰筒瓦歇山大屋顶下悬着邓小平先生亲题的巨匾，门前蹲踞一对百年青石雄狮。要是你上到四层大钊阅览室，抬头望向北窗，博雅塔四季景致正好撞进眼帘！',
  },
  {
    id: '08_lijiao', lm: 'lijiao', title: '理科教学楼（理教）与理科楼群',
    pos: [242, 343], path: [[144.9, 300.9], [237.3, 300.0], [242, 343]],
    lookAt: [302, 14, 343], camOff: [-14, 18.0, -28],
    text: '再往东过一条街，咱们到了全校课容量最硬核、考试周最让人心跳加速的地方——理科教学楼“理教”，全名黄廷方楼！七层高楼戴着一顶气派的中式灰瓦大屋顶，多少高数、线代、大学物理大课都在这儿的阶梯教室开讲，黑板一写写满三层推拉板！东边紧连着理科一号楼、理科二号楼逸夫苑和理科三号楼，南面就是第二教学楼，堪称燕园最密集的学霸能量场！',
  },
  {
    id: '09_yijiao', lm: 'yijiao', title: '第一教学楼',
    pos: [63, 228], path: [[235, 255], [122.9, 255.1], [107.5, 239.7], [89.3, 226.5], [63, 228]],
    lookAt: [63, 9, 201], camOff: [24, 13.0, 8],
    text: '图书馆正北面这座红墙大屋顶老建筑，就是第一教学楼“一教”，始建于上世纪五十年代。多少北大人大一的第一堂课、第一次紧张的点名、第一次在阶梯教室屏息听大师讲授，都是从这里开始的。南坡几株老槐树和银杏树到了秋天沙沙作响，满地碎金，简直比电影镜头还浪漫！',
  },
  {
    id: '10_boya_yiti', lm: 'boya', title: '博雅塔与第一体育馆（一体）',
    pos: [154.1, 41.6], path: [[99.7, 178.4], [170.2, 176.0], [207.1, 172.2], [159.3, 80.9], [154.1, 41.6]],
    lookAt: [186, 20, 79], camOff: [-24, 15.0, -24],
    text: '哈哈，看抬头这尊 37 米高、十三层八角密檐的古塔——博雅塔！其实它是 1924 年建成的燕京大学水塔，特意照着通州燃灯塔修成辽代砖塔，既实用又诗意！再往北看，西临未名湖、东接东操场的那座古色古香大屋顶老建筑，就是 1931 年建的第一体育馆“一体”，青砖灰瓦庑殿顶配红柱彩画，和二体南北呼应，堪称燕园最气派的老体育馆！',
  },
  {
    id: '11_weiming_north', lm: 'weiming', title: '未名湖畔与北岸古建群',
    pos: [30, -104], path: [[152.9, -37.3], [135.0, -100.2], [108.6, -127.5], [94.6, -105.3], [30, -104]],
    lookAt: [10, 4, -20], camOff: [-18, 12.0, -20],
    text: '欢迎来到燕园灵魂——未名湖！当年国学大师钱穆先生一拍案：就叫“未名湖”吧，越是未名，越有无尽想象。瞧湖里的翻尾石鱼、东岸静泊的乾隆石舫，还有湖心岛上的湖心亭与慈济寺山门。回头再望北岸，体斋、健斋以及德斋、才斋、均斋、备斋两座对称青砖红柱古合院一字排开，灰瓦飞檐倒映碧波，美得像一幅水墨长卷！',
  },
  {
    id: '12_waiwenlou', lm: 'waiwenlou', title: '未名湖西岸、民主楼与外文楼',
    pos: [-260, -49], path: [[-2.0, -103.4], [-41.2, -88.8], [-48.0, -53.6], [-210, -50], [-260, -49]],
    lookAt: [-310, 9, -46], camOff: [22, 12.0, 18],
    text: '顺着湖岸向西漫步，春柳拂波、秋叶鎏金、冬日冰场热闹非凡。抬头看贝公楼西北侧，这两座粉墙红柱、飞檐彩画的古典大屋顶名楼，就是民主楼和外文楼！外文楼原名“穆楼”，建于 1920 年代，汉白玉台基配上朱红格扇花窗与青灰歇山顶，和南侧静园、西侧湖景浑然天成，满满都是百年燕京书卷气！',
  },
  {
    id: '13_bangong', lm: 'bangong', title: '办公楼（贝公楼）与蔡元培像',
    pos: [-252.0, 2.0], path: [[-261.5, -42.0], [-251.8, -22.9], [-252.0, 2.0]],
    lookAt: [-273, 10, 1.5], camOff: [22, 12.0, 16],
    text: '转到办公楼东侧松柏草坪，咱们先向蔡元培先生青铜半身像致个敬。正是先生当年倡导“思想自由，兼容并包”，才让北大成为近代中国思想的灯塔。紧接着西边这座气势恢宏的宫殿式大楼，就是亨利·墨菲的杰作办公楼——老学生习惯叫它“贝公楼”，高举折灰筒瓦歇山大屋顶配上蓝绿金苏式彩画，庄重又灵动！',
  },
  {
    id: '14_huabiao', lm: 'huabiao', title: '华表、大花坛与荷花池',
    pos: [-348, 5.1], path: [[-256, 36], [-285, 36], [-295, 6.5], [-311.7, 6.1], [-325.4, 4.8], [-348, 5.1]],
    lookAt: [-353, 8, 5.5], camOff: [-20, 10.0, 16],
    text: '穿过贝公楼来到西草坪礼仪中轴，眼前五彩缤纷的大花坛后，巍然矗立着一对汉白玉盘龙华表，它们可是圆明园安佑宫的百年遗物，柱身云龙翔动、顶部蹲着望天吼，默默守护燕园岁月变迁。往南望去，荷花池碧叶田田，池畔那座灰瓦银檐现代建筑，正是见证北大百廿风华的校史馆。',
  },
  {
    id: '15_ximen', lm: 'ximen', title: '西校门（校友门）圆满告别',
    pos: [-446, 5.0], path: [[-377.5, 5.3], [-413.4, 5.1], [-428, 5.0], [-446, 5.0]],
    lookAt: [-428, 6.5, 5.5], camOff: [-22, 8.5, 14],
    text: '不知不觉，咱们已经穿过五开间灰筒瓦歇山顶、彩画金碧辉煌的西校门，也就是大家心心念念的校友门！回头看一眼朱红大门、门前石狮和毛主席手书的“北京大学”鎏金匾额，今天这趟从南门进、西门出的燕园漫步就圆满收官啦。愿未名湖的波光、博雅塔的剪影和这一草一木，永远陪在你心里，下回再见！',
  },
];

function makeYanyuanTourGuide() {
  const getEl = (id) => document.getElementById(id);
  const group = new THREE.Group();
  group.name = 'yanyuanTourGuide';
  group.visible = false;

  // 3D 北大法学院老学长导览模型（藏青休闲西装 + 白衬衫 + 北大红领带 + 细框眼镜 + 手持红金「燕园导览」小旗）
  const body = new THREE.Group();
  body.scale.setScalar(1.22);
  group.add(body);

  const mSkin = new THREE.MeshStandardMaterial({ color: '#f0c49e', roughness: 0.72 });
  const mHair = new THREE.MeshStandardMaterial({ color: '#1b1a18', roughness: 0.85 });
  const mSuit = new THREE.MeshStandardMaterial({ color: '#1e314e', roughness: 0.74 });
  const mShirt = new THREE.MeshStandardMaterial({ color: '#f3f4f6', roughness: 0.70 });
  const mTie = new THREE.MeshStandardMaterial({ color: '#9e2420', roughness: 0.55 });
  const mPants = new THREE.MeshStandardMaterial({ color: '#1d222c', roughness: 0.82 });
  const mShoes = new THREE.MeshStandardMaterial({ color: '#2b201b', roughness: 0.65 });
  const mGlasses = new THREE.MeshStandardMaterial({ color: '#22262e', metalness: 0.6, roughness: 0.35 });
  const mPole = new THREE.MeshStandardMaterial({ color: '#e6c25a', metalness: 0.45, roughness: 0.38 });

  // 导游旗高清纹理（红底金边「燕园导览」）
  const flagTex = canvasTex(256, 128, (g, cw, ch) => {
    g.fillStyle = '#a62620';
    g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#ebd082';
    g.lineWidth = 8;
    g.strokeRect(4, 4, cw - 8, ch - 8);
    g.fillStyle = '#fff0bc';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 46px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
    g.fillText('燕园导览', cw / 2, ch / 2 + 2);
  }, false);
  const mFlag = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55, side: THREE.DoubleSide });

  // 躯干与西装领口/北大红领带
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), mSuit);
  torso.position.y = 1.04; torso.castShadow = true; body.add(torso);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.252), mShirt);
  shirt.position.set(0, 1.18, 0.005); body.add(shirt);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.26), mTie);
  tie.position.set(0, 1.14, 0.01); body.add(tie);
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.04), mSuit);
  lapelL.position.set(-0.09, 1.18, 0.12); lapelL.rotation.z = -0.22; body.add(lapelL);
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.04), mSuit);
  lapelR.position.set(0.09, 1.18, 0.12); lapelR.rotation.z = 0.22; body.add(lapelR);

  // 头部、发型与细框眼镜
  const headGrp = new THREE.Group();
  headGrp.position.y = 1.48;
  body.add(headGrp);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), mSkin);
  head.castShadow = true; headGrp.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.174, 14, 8, 0, TAU, 0, Math.PI * 0.58), mHair);
  hair.position.set(0, 0.02, -0.015); headGrp.add(hair);
  const frameL = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.007, 6, 14), mGlasses);
  frameL.position.set(-0.056, 0.01, 0.156); headGrp.add(frameL);
  const frameR = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.007, 6, 14), mGlasses);
  frameR.position.set(0.056, 0.01, 0.156); headGrp.add(frameR);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.009, 0.009), mGlasses);
  bridge.position.set(0, 0.012, 0.156); headGrp.add(bridge);

  const mkLimb = (x, y, w, h, d, mat, dy, withShoe) => {
    const p = new THREE.Group(); p.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.y = dy; m.castShadow = true; p.add(m);
    if (withShoe) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.08, d + 0.08), mShoes);
      sh.position.set(0, dy - h * 0.5 + 0.02, 0.035); sh.castShadow = true; p.add(sh);
    }
    body.add(p);
    return p;
  };
  const armL = mkLimb(-0.27, 1.26, 0.125, 0.50, 0.125, mSuit, -0.22, false);
  const armR = mkLimb(0.27, 1.26, 0.125, 0.50, 0.125, mSuit, -0.22, false);
  const legL = mkLimb(-0.11, 0.74, 0.145, 0.68, 0.145, mPants, -0.34, true);
  const legR = mkLimb(0.11, 0.74, 0.145, 0.68, 0.145, mPants, -0.34, true);
  // 白袖口与双手
  for (const arm of [armL, armR]) {
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.13), mShirt);
    cuff.position.y = -0.45; arm.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mSkin);
    hand.position.y = -0.50; arm.add(hand);
  }

  // 右手手持金杆红旗「燕园导览」
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.52, 6), mPole);
  pole.position.set(0.02, -0.44, 0.20);
  pole.rotation.x = 0.50;
  armR.add(pole);
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), mFlag);
  flagMesh.position.set(0.32, 0.56, 0);
  pole.add(flagMesh);

  const audio = new Audio();
  audio.preload = 'auto';

  const st = {
    active: false, paused: false, muted: false, idx: 0,
    phase: 'walk',
    x: 158.5, z: 914, yaw: Math.PI,
    waypoints: [], segLengths: [], totalLen: 0, walkDist: 0, walkSpd: 24,
    talkT: 0, talkFallbackDur: 12.0, audioReady: false,
    camPos: new THREE.Vector3(169.5, 9, 914),
    camLook: new THREE.Vector3(158.5, 5.5, 900),
    curCamPos: new THREE.Vector3(169.5, 9, 914),
    curCamLook: new THREE.Vector3(158.5, 5.5, 900),
  };

  function setStatus(msg) { const el = getEl('tbStatus'); if (el) el.textContent = msg; }

  function playStopAudio(stop) {
    audio.pause();
    audio.currentTime = 0;
    st.audioReady = false;
    st.talkT = 0;
    st.talkFallbackDur = Math.max(9.0, stop.text.length * 0.16);
    audio.muted = st.muted;
    audio.src = `audio/${stop.id}.mp3`;
    audio.onplaying = () => { st.audioReady = true; setStatus('🔊 语音讲解中…'); };
    audio.onended = () => {
      if (st.active && !st.paused && st.phase === 'talk') nextStop();
    };
    audio.onerror = () => {
      st.audioReady = false;
      setStatus('📝 字幕导览（可点「重播」开声）');
    };
    const pr = audio.play();
    if (pr && pr.catch) pr.catch(() => {
      st.audioReady = false;
      setStatus('📝 字幕导览（浏览器拦截自动播放，可点「重播」）');
    });
  }

  function updateBarUI() {
    const stop = GUIDE_STOPS[st.idx];
    const tEl = getEl('tbTitle'); if (tEl) tEl.textContent = stop.title;
    const pEl = getEl('tbProg'); if (pEl) pEl.textContent = `${st.idx + 1} / ${GUIDE_STOPS.length}`;
    const xEl = getEl('tbText'); if (xEl) xEl.textContent = stop.text;
    const psEl = getEl('tbPause'); if (psEl) psEl.textContent = st.paused ? '▶ 继续' : '⏸ 暂停';
    const mEl = getEl('tbMute'); if (mEl) mEl.textContent = st.muted ? '🔇 已静音' : '🔊 声音开';
    const sel = getEl('tbSelect'); if (sel) sel.value = String(st.idx);
  }

  const selEl = getEl('tbSelect');
  if (selEl && !selEl.options.length) {
    GUIDE_STOPS.forEach((s, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `${String(i + 1).padStart(2, '0')} ${s.title}`;
      selEl.appendChild(opt);
    });
  }

  function goToStop(newIdx, teleport) {
    const prevIdx = st.idx;
    st.idx = ((newIdx % GUIDE_STOPS.length) + GUIDE_STOPS.length) % GUIDE_STOPS.length;
    const stop = GUIDE_STOPS[st.idx];
    audio.pause();
    updateBarUI();
    if (teleport) {
      st.x = stop.pos[0]; st.z = stop.pos[1];
      st.phase = 'talk';
      const y = terrainH(st.x, st.z);
      st.camPos.set(st.x + stop.camOff[0], Math.max(y + 2.8, y + stop.camOff[1]), st.z + stop.camOff[2]);
      st.camLook.set(stop.lookAt[0], stop.lookAt[1], stop.lookAt[2]);
      st.curCamPos.copy(st.camPos);
      st.curCamLook.copy(st.camLook);
      playStopAudio(stop);
    } else {
      const pts = [[st.x, st.z]];
      if (st.idx === prevIdx + 1 && stop.path && stop.path.length) {
        for (const p of stop.path) pts.push(p);
      } else if (st.idx === prevIdx - 1 && GUIDE_STOPS[prevIdx].path && GUIDE_STOPS[prevIdx].path.length) {
        const rev = [...GUIDE_STOPS[prevIdx].path].reverse();
        for (const p of rev.slice(1)) pts.push(p);
        pts.push(stop.pos);
      } else {
        st.x = stop.pos[0]; st.z = stop.pos[1];
        st.phase = 'talk';
        playStopAudio(stop);
        return;
      }
      st.waypoints = pts;
      st.segLengths = [];
      st.totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        st.segLengths.push(d);
        st.totalLen += d;
      }
      st.walkDist = 0;
      st.walkSpd = clamp(st.totalLen / 4.2, 16, 38);
      st.phase = st.totalLen > 0.2 ? 'walk' : 'talk';
      if (st.phase === 'talk') playStopAudio(stop);
      else setStatus('🚶 学长正沿校道带路前往下一站…');
    }
  }

  function nextStop() {
    if (st.idx + 1 >= GUIDE_STOPS.length) {
      st.paused = true;
      updateBarUI();
      setStatus('🎉 全程导览已圆满结束（西校门）');
      return;
    }
    goToStop(st.idx + 1, false);
  }

  return {
    group,
    get active() { return st.active; },
    get pos() { return { x: st.x, z: st.z }; },
    start(startIdx = 0) {
      st.active = true; st.paused = false;
      group.visible = true;
      const bar = getEl('tourBar'); if (bar) bar.classList.add('show');
      const hint = getEl('hint'); if (hint) hint.style.display = 'none';
      goToStop(startIdx, true);
    },
    stop() {
      st.active = false; st.paused = false;
      audio.pause();
      group.visible = false;
      const bar = getEl('tourBar'); if (bar) bar.classList.remove('show');
      const hint = getEl('hint'); if (hint) hint.style.display = '';
    },
    togglePause() {
      if (!st.active) return;
      st.paused = !st.paused;
      if (st.paused) audio.pause();
      else if (st.phase === 'talk' && st.audioReady) audio.play().catch(() => {});
      updateBarUI();
    },
    toggleMute() {
      st.muted = !st.muted;
      audio.muted = st.muted;
      updateBarUI();
    },
    prev() { if (st.active) goToStop(st.idx - 1, false); },
    next() { if (st.active) goToStop(st.idx + 1, false); },
    jump(i) { if (st.active) goToStop(i, false); },
    replay() { if (st.active) { st.paused = false; st.phase = 'talk'; updateBarUI(); playStopAudio(GUIDE_STOPS[st.idx]); } },
    update(dt, t, camera) {
      if (!st.active) return;
      const stop = GUIDE_STOPS[st.idx];
      if (!st.paused) {
        if (st.phase === 'walk') {
          st.walkDist += dt * st.walkSpd;
          if (st.walkDist >= st.totalLen) {
            const last = st.waypoints[st.waypoints.length - 1];
            st.x = last[0]; st.z = last[1];
            st.phase = 'talk';
            playStopAudio(stop);
          } else {
            let rem = st.walkDist;
            for (let i = 0; i < st.segLengths.length; i++) {
              const sl = st.segLengths[i];
              if (rem <= sl || i === st.segLengths.length - 1) {
                const a = st.waypoints[i], b = st.waypoints[i + 1];
                const f = sl > 0.001 ? clamp(rem / sl, 0, 1) : 1;
                st.x = lerp(a[0], b[0], f);
                st.z = lerp(a[1], b[1], f);
                const dx = b[0] - a[0], dz = b[1] - a[1];
                if (Math.hypot(dx, dz) > 0.05) {
                  const tyaw = Math.atan2(dx, dz);
                  let diff = ((tyaw - st.yaw + Math.PI * 3) % TAU) - Math.PI;
                  st.yaw += diff * (1 - Math.exp(-dt * 8));
                }
                break;
              }
              rem -= sl;
            }
          }
        } else {
          // 讲解时面向镜头，并自带温和手势与点头
          const tyaw = Math.atan2(camera.position.x - st.x, camera.position.z - st.z);
          let diff = ((tyaw - st.yaw + Math.PI * 3) % TAU) - Math.PI;
          st.yaw += diff * (1 - Math.exp(-dt * 6));
          if (st.audioReady && (audio.ended || (isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05))) {
            nextStop();
          } else if (!st.audioReady) {
            st.talkT += dt;
            if (st.talkT >= st.talkFallbackDur) nextStop();
          }
        }
      }

      // 更新 3D 人物位置与姿态动画
      const y = terrainH(st.x, st.z);
      group.position.set(st.x, y, st.z);
      group.rotation.y = st.yaw;
      if (st.phase === 'walk' && !st.paused) {
        const sw = Math.sin(t * 9.5);
        legL.rotation.x = sw * 0.62; legR.rotation.x = -sw * 0.62;
        armL.rotation.x = -sw * 0.48; armR.rotation.x = -0.32 + sw * 0.22;
        headGrp.rotation.x = 0.04;
        body.position.y = Math.abs(sw) * 0.045;
      } else {
        legL.rotation.x = 0; legR.rotation.x = 0;
        const talkWave = st.paused ? 0 : Math.sin(t * 3.8);
        armL.rotation.x = -0.25 + talkWave * 0.16;
        armR.rotation.x = -0.45 + Math.sin(t * 2.4) * 0.10;
        headGrp.rotation.x = talkWave * 0.07;
        body.position.y = 0;
      }
      // 小旗随微风轻轻飘摆
      flagMesh.rotation.y = Math.sin(t * 5.2) * 0.14;

      // 平滑跟拍镜头（防穿地）
      if (st.phase === 'walk') {
        const backX = st.x - Math.sin(st.yaw) * 14.5;
        const backZ = st.z - Math.cos(st.yaw) * 14.5;
        const by = terrainH(backX, backZ);
        st.camPos.set(backX, Math.max(by + 3.2, y + 6.8), backZ);
        st.camLook.set(st.x + Math.sin(st.yaw) * 5.5, y + 2.2, st.z + Math.cos(st.yaw) * 5.5);
      } else {
        const tx = st.x + stop.camOff[0], tz = st.z + stop.camOff[2];
        const ty = terrainH(tx, tz);
        st.camPos.set(tx, Math.max(ty + 2.8, y + stop.camOff[1]), tz);
        st.camLook.set(stop.lookAt[0], stop.lookAt[1], stop.lookAt[2]);
      }
      const kCam = 1 - Math.exp(-dt * (st.phase === 'walk' ? 3.2 : 2.2));
      st.curCamPos.lerp(st.camPos, kCam);
      st.curCamLook.lerp(st.camLook, kCam);
      camera.position.copy(st.curCamPos);
      camera.lookAt(st.curCamLook);
    },
  };
}
