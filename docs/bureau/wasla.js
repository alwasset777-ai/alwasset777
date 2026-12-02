/* ============================================================
   وصلة العقار — لعبة كلمات متقاطعة بأسلوب «وصلة»: مجموعات ← مراحل ← أسئلة (بالصور)
   كيتخدم فالتطبيق (#/game) وفالصفحة العمومية game.html. المراحل فـ wasla-levels.js (W777_WL).
   W777_CW.mount(root, host) — host: { logo, onFinish({points, words}), loadBoard(), shareUrl }
   ============================================================ */
(function () {
  'use strict';
  const LS = 'w777_wasla';
  const IMG = 'game/img/';
  const MOUNIR = 'game/mounir.webp?v=1'; // منير بلباس اللعبة
  const START_HELPS = 6;

  const T = {
    ar: {
      title: 'وصلة العقار', play: 'العب', groups: 'المجموعات', stage: 'المرحلة', helps: 'مساعدات', stars: 'نجوم', pts: 'نقطة',
      settings: 'الإعدادات', lang: 'اللغة', close: 'إغلاق', back: 'رجوع', remove: 'احذف حرفًا', reveal: 'اكشف حرفًا', clear: 'مسح',
      locked: 'أكمل المجموعة السابقة لفتح هذه المجموعة', lockedStage: 'حُلّ المرحلة السابقة أولًا', noHelps: 'نفدت المساعدات — حُلّ مراحل أخرى لتربح مساعدات جديدة',
      wrong: 'إجابة غير صحيحة، حاول مرة أخرى', good: 'أحسنت!', stageDone: 'أتممتَ المرحلة', next: 'المرحلة التالية', toGroup: 'العودة إلى المواضيع', earned: 'ربحتَ',
      board: 'ترتيب المشتركين', noBoard: 'يظهر الترتيب للمشتركين في تطبيق مجموعة الوسيط فقط.', empty: 'لم يلعب أحد بعد — كن الأول!', me: 'أنت',
      share: 'شارك اللعبة', shareTxt: 'جرّب «وصلة العقار» — لعبة الأسئلة العقارية من مكتب الوسيط 777 🧩🏠', saved: 'سُجّلت نقاطك في الترتيب ✓',
      credits: 'حقوق الصور', pick: 'اسحب إصبعك على كلمة في الشبكة', picQ: 'سؤال بالصورة', how: 'كيف تلعب؟',
      howTxt: 'اسحب إصبعك على خانات كلمة في الشبكة ليظهر السؤال (وأحيانًا بالصورة)، ثم ركّب الإجابة من الحروف المقترحة. تظهر باللون الأصفر الحروفُ المشتركة مع الكلمات المحلولة. يحذف زر «احذف حرفًا» حرفًا زائدًا، ويكشف لك زر «اكشف حرفًا» حرفًا من الإجابة. حلُّ المرحلة دون مساعدات يمنحك 3 نجوم.',
      allDone: 'أنهيتَ جميع المراحل! 🏆', puzzle: 'لغز رقم', cheers: ['أحسنت! 🎉', 'ممتاز! 👏', 'رائع جدًا! 🔥', 'واصل هكذا! 💪'], sad: 'لا بأس، حاول مرة أخرى 💪', tapMe: 'اضغط عليّ إن احتجت إلى مساعدة 😉', ask: 'اسأل منير', askT: 'منير — مساعد اللعبة', askPh: 'اسأل منير عن أي شيء في العقار…', chips: ['ما الإجابة؟', 'اشرح لي هذه الكلمة', 'أعطني مثالًا من المغرب'], ansIs: 'الإجابة هي', ansMore: 'إن أردت شرح الكلمة، فاضغط على «اشرح لي هذه الكلمة».', voiceOn: 'الصوت مُفعَّل', voiceOff: 'الصوت متوقف', thinking: 'منير يفكّر…', aiErr: 'حدث خلل في الاتصال، أعد المحاولة بعد قليل.', aiQuota: 'بلغتَ الحد اليومي للأسئلة، عُد غدًا إن شاء الله.', send: 'إرسال', aiHi: 'مرحبًا! أنا منير 🤖 اسألني عن هذا السؤال أو عن أي كلمة عقارية تريد فهمها.', whatIs: 'ما هذا؟', info: 'معلومات عقارية', helpsInfo: 'تربح مساعدة مع كل لغز تحلّه، ومساعدتين إن حللته دون مساعدات ⭐⭐⭐',
    },
    fr: {
      title: 'Wasla Immo', play: 'Jouer', groups: 'Groupes', stage: 'Étape', helps: 'Aides', stars: 'étoiles', pts: 'points',
      settings: 'Réglages', lang: 'Langue', close: 'Fermer', back: 'Retour', remove: 'Retirer une lettre', reveal: 'Révéler une lettre', clear: 'Effacer',
      locked: 'Terminez le groupe précédent pour le débloquer', lockedStage: 'Résolvez d’abord l’étape précédente', noHelps: 'Plus d’aides — résolvez des étapes pour en gagner',
      wrong: 'Mauvaise réponse, réessayez', good: 'Bravo !', stageDone: 'Étape terminée', next: 'Étape suivante', toGroup: 'Retour aux thèmes', earned: 'Gagné',
      board: 'Classement des membres', noBoard: 'Le classement est réservé aux membres d’Al Wasset 777.', empty: 'Personne n’a encore joué — soyez le premier !', me: 'Vous',
      share: 'Partager le jeu', shareTxt: 'Essayez « Wasla Immo », le jeu de questions immobilières d’Al Wasset 777 🧩🏠', saved: 'Points enregistrés au classement ✓',
      credits: 'Crédits photos', pick: 'Glissez le doigt sur un mot de la grille', picQ: 'Question en image', how: 'Comment jouer ?',
      howTxt: 'Glissez le doigt sur un mot de la grille pour voir sa question (parfois en image), puis composez la réponse avec les lettres proposées. Les lettres partagées avec des mots déjà trouvés apparaissent en jaune. « Retirer une lettre » enlève une lettre inutile, « Révéler une lettre » en donne une. Sans aide = 3 étoiles.',
      allDone: 'Vous avez terminé toutes les étapes ! 🏆', puzzle: 'Énigme n°', cheers: ['Bravo ! 🎉', 'Excellent ! 👏', 'Super ! 🔥', 'Continue ! 💪'], sad: 'Pas grave, réessayez 💪', tapMe: 'Touchez-moi si vous avez besoin d’aide 😉', ask: 'Demander à Mounir', askT: 'Mounir — l’assistant du jeu', askPh: 'Posez votre question sur l’immobilier…', chips: ['Quelle est la réponse ?', 'Explique-moi ce mot', 'Un exemple au Maroc'], ansIs: 'La réponse est', ansMore: 'Pour comprendre le mot, appuie sur « Explique-moi ce mot ».', voiceOn: 'Son activé', voiceOff: 'Son coupé', thinking: 'Mounir réfléchit…', aiErr: 'Problème de connexion, réessayez dans un instant.', aiQuota: 'Limite de questions atteinte pour aujourd’hui, revenez demain.', send: 'Envoyer', aiHi: 'Bonjour ! Je suis Mounir 🤖 Posez-moi une question sur cette énigme ou sur n’importe quel mot de l’immobilier.', whatIs: 'Qu’est-ce que c’est ?', info: 'Culture immobilière', helpsInfo: 'Chaque énigme résolue rapporte 1 aide, 2 si vous la résolvez sans aide ⭐⭐⭐',
    },
    en: {
      title: 'Real-Estate Wasla', play: 'Play', groups: 'Groups', stage: 'Stage', helps: 'Helps', stars: 'stars', pts: 'points',
      settings: 'Settings', lang: 'Language', close: 'Close', back: 'Back', remove: 'Remove a letter', reveal: 'Reveal a letter', clear: 'Clear',
      locked: 'Finish the previous group to unlock it', lockedStage: 'Solve the previous stage first', noHelps: 'No helps left — solve stages to earn more',
      wrong: 'Wrong answer, try again', good: 'Well done!', stageDone: 'Stage complete', next: 'Next stage', toGroup: 'Back to topics', earned: 'Earned',
      board: 'Members ranking', noBoard: 'The ranking is for Al Wasset 777 members.', empty: 'Nobody has played yet — be the first!', me: 'You',
      share: 'Share the game', shareTxt: 'Try “Real-Estate Wasla”, the property quiz game by Al Wasset 777 🧩🏠', saved: 'Points saved to the ranking ✓',
      credits: 'Photo credits', pick: 'Swipe across a word in the grid', picQ: 'Picture question', how: 'How to play?',
      howTxt: 'Swipe across a word in the grid to see its question (sometimes a picture), then build the answer with the suggested letters. Letters shared with solved words show in yellow. “Remove a letter” takes out a wrong letter, “Reveal a letter” gives you one. No help = 3 stars.',
      allDone: 'You finished every stage! 🏆', puzzle: 'Puzzle', cheers: ['Well done! 🎉', 'Excellent! 👏', 'Awesome! 🔥', 'Keep going! 💪'], sad: 'No worries, try again 💪', tapMe: 'Tap me if you need help 😉', ask: 'Ask Mounir', askT: 'Mounir — game assistant', askPh: 'Ask anything about real estate…', chips: ['What is the answer?', 'Explain this word', 'An example in Morocco'], ansIs: 'The answer is', ansMore: 'To understand the word, tap “Explain this word”.', voiceOn: 'Sound on', voiceOff: 'Sound off', thinking: 'Mounir is thinking…', aiErr: 'Connection problem, please try again shortly.', aiQuota: 'Daily question limit reached, come back tomorrow.', send: 'Send', aiHi: 'Hi! I’m Mounir 🤖 Ask me about this puzzle or any real-estate word you want to understand.', whatIs: 'What is this?', info: 'Real-estate knowledge', helpsInfo: 'Each solved puzzle gives 1 help, 2 if solved with no help ⭐⭐⭐',
    },
  };
  const LANG_NAMES = { ar: 'العربية', en: 'English', fr: 'Français' };
  const GROUPS = {
    house: ['🏠', 'أجزاء المنزل', 'La maison', 'The house'], types: ['🏘️', 'أنواع العقارات', 'Types de biens', 'Property types'],
    sale: ['🤝', 'البيع والشراء', 'Vente & achat', 'Buying & selling'], rent: ['🔑', 'الكراء', 'Location', 'Renting'],
    build: ['🏗️', 'البناء والأشغال', 'Construction', 'Construction'], deco: ['🛋️', 'الديكور والتجهيز', 'Déco & équipement', 'Decor & fittings'],
    city: ['🏙️', 'المدينة والحي', 'Ville & quartier', 'City & neighbourhood'], meknes: ['🇲🇦', 'مدن المغرب', 'Villes du Maroc', 'Cities of Morocco'],
    money: ['💰', 'المال والتمويل', 'Argent & financement', 'Money & finance'], law: ['⚖️', 'القانون والتوثيق', 'Droit & actes', 'Law & deeds'],
    jobs: ['👔', 'مهن العقار', 'Métiers de l’immobilier', 'Real-estate jobs'], mix: ['🎲', 'منوعات', 'Divers', 'Mixed'],
  };
  const gName = (g, lang) => (GROUPS[g] || ['🎲', g, g, g])[lang === 'ar' ? 1 : lang === 'fr' ? 2 : 3];
  const ALPHA = {
    ar: 'اااللليييووومممنننررربببتتتعععهههددسسقكفحجطصشزخذضظغثة',
    fr: 'EEEEEAAAIIISSSNNNRRRTTTOOOULLDDCCMMPPGBVHFQJXYZK',
    en: 'EEEEETTTAAAOOIIINNNSSSRRRHHLLDDCCUUMMFPGWYBVKXJQZ',
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // مولد أرقام عشوائية ثابت (نفس الحروف لنفس السؤال)
  function rng(seed) { let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }

  const load = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const store = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) { /* */ } };
  // غير نسخة وحدة ديال اللعبة خدامة: ملي كنرجعو لـ #/game، النسخة القديمة كتوقف (ما تعاودش تصيفط النقط)
  let GEN = 0, onResize = null;

  function css() {
    if (document.getElementById('wl-css')) return;
    const st = document.createElement('style');
    st.id = 'wl-css';
    st.textContent = `
.wl,.wl-mod{--r:#c8102e;--k:#111;--w:#fff;--y:#ffd54a}
.wl{max-width:980px;margin:0 auto;font-family:inherit;color:var(--k)}
.wl *{box-sizing:border-box}
.wl-top{display:flex;align-items:center;gap:10px;background:var(--k);color:#fff;border-radius:18px;padding:10px 12px;border-bottom:4px solid var(--r)}
.wl-top img.lg{width:52px;height:52px;border-radius:50%;background:#fff;border:2px solid var(--r);object-fit:cover}
.wl-top h2{margin:0;font-size:19px;flex:1;line-height:1.2;min-width:0}.wl-top h2 small{display:block;font-size:12px;opacity:.75;font-weight:600}
.wl-chip{background:#fff;color:var(--k);border-radius:999px;padding:5px 10px;font-weight:800;font-size:13px;white-space:nowrap}
.wl-ib{background:var(--r);color:#fff;border:0;border-radius:12px;min-width:40px;height:40px;font-size:18px;cursor:pointer;font-weight:800;padding:0 10px}
.wl-ib.w{background:#fff;color:var(--k)}
.wl-groups{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:14px}
.wl-g{position:relative;border:0;border-radius:18px;overflow:hidden;min-height:132px;background:#222 center/cover;color:#fff;text-align:start;cursor:pointer;padding:0;box-shadow:0 6px 18px rgba(0,0,0,.18)}
.wl-g .ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.82))}
.wl-g .in{position:absolute;inset:auto 0 0 0;padding:10px 12px}
.wl-g b{display:block;font-size:17px}.wl-g .em{position:absolute;top:8px;inset-inline-start:10px;font-size:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.wl-bar{height:7px;background:rgba(255,255,255,.3);border-radius:9px;margin-top:6px;overflow:hidden}.wl-bar i{display:block;height:100%;background:var(--r)}
.wl-g .meta{font-size:12px;opacity:.9;margin-top:3px}
.wl-g.wl-lock{filter:grayscale(1);opacity:.7}.wl-g.wl-lock::after{content:'🔒';position:absolute;top:8px;inset-inline-end:10px;font-size:22px}
.wl-stages{display:flex;flex-wrap:wrap;gap:14px;margin-top:16px;justify-content:center}
.wl-s{width:78px;height:78px;flex:0 0 78px;padding:0;border-radius:50%;border:3px solid var(--k);background:#fff;font-size:24px;font-weight:900;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--k)}
.wl-s small{font-size:12px;letter-spacing:1px;color:#e0a800}.wl-s.done{background:var(--k);color:#fff}.wl-s.cur{background:var(--r);color:#fff;border-color:var(--r);box-shadow:0 0 0 4px rgba(200,16,46,.25)}
.wl-s.wl-lock{opacity:.45;cursor:not-allowed}
.wl-play{display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px}
@media(min-width:860px){.wl-play{grid-template-columns:1.1fr 1fr;align-items:start}}
.wl-board{background:var(--k);border-radius:16px;padding:10px;display:flex;justify-content:center;overflow:auto}
.wl-grid{display:grid;gap:3px}
.wl-c{border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:900;position:relative;user-select:none}
.wl-c.on{background:#fff;color:var(--k);cursor:pointer}.wl-c.ok{background:#e8f5e9;color:#0a7a2f}
.wl-c.sel{background:var(--y)!important;color:var(--k)}.wl-c.sel.ok{background:#ffe680!important}
.wl-c .pic{position:absolute;top:0;inset-inline-start:1px;font-size:9px;line-height:1}
.wl-q{background:#fff;border:2px solid var(--k);border-radius:18px;padding:12px;box-shadow:0 6px 18px rgba(0,0,0,.08)}
.wl-qimg{width:100%;max-height:230px;object-fit:cover;border-radius:14px;display:block;background:#eee;cursor:zoom-in}
.wl-cred{font-size:10px;color:#777;margin:3px 2px 0;direction:ltr;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.wl-qt{font-size:18px;font-weight:800;margin:10px 2px;line-height:1.5}
.wl-qt .tag{display:inline-block;background:var(--r);color:#fff;border-radius:8px;font-size:12px;padding:2px 8px;margin-inline-end:6px;vertical-align:middle}
.wl-slots{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:10px 0}
.wl-slot{width:40px;height:46px;border-radius:9px;border:2px solid var(--k);background:#fff;font-size:22px;font-weight:900;display:flex;align-items:center;justify-content:center;cursor:pointer}
.wl-slot.lk{background:var(--y);cursor:default}.wl-slot.rv{background:#ffe0e5;border-color:var(--r);cursor:default}
.wl-slot.ok{background:#0a7a2f;color:#fff;border-color:#0a7a2f}
.wl-bank{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px;margin-top:6px}
.wl-t{height:48px;border-radius:12px;border:0;background:var(--k);color:#fff;font-size:22px;font-weight:900;cursor:pointer;box-shadow:0 3px 0 var(--r)}
.wl-t{touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .08s,box-shadow .08s,opacity .12s}
.wl-t:active{transform:translateY(2px) scale(.94);box-shadow:none}.wl-t.used,.wl-t.gone{visibility:hidden;opacity:0}
.wl-slot{touch-action:manipulation;-webkit-tap-highlight-color:transparent}.wl-slot.pop{animation:wl-pop .18s ease-out}
@keyframes wl-pop{0%{transform:scale(.7)}70%{transform:scale(1.12)}100%{transform:none}}
.wl-acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.wl-acts button{flex:1 1 30%;min-height:44px;border-radius:12px;border:2px solid var(--k);background:#fff;font-weight:800;cursor:pointer;font-size:14px}
.wl-acts .h{background:var(--r);color:#fff;border-color:var(--r)}
.wl-shake{animation:wl-sh .4s}@keyframes wl-sh{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.wl-msg{min-height:22px;text-align:center;font-weight:800;margin-top:8px}.wl-msg.bad{color:var(--r)}.wl-msg.okm{color:#0a7a2f}
.wl-panel{background:#fff;border-radius:16px;padding:12px;margin-top:14px;border:2px solid #eee}
.wl-panel h3{margin:0 0 8px;font-size:16px}.wl-rank{display:flex;gap:8px;padding:6px 4px;border-bottom:1px solid #eee}.wl-rank.me{background:#fff3f5;font-weight:800}
.wl-rank b{width:30px}.wl-rank span{flex:1}
.wl-mod{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}
.wl-mod>div{background:#fff;border-radius:20px;max-width:440px;width:100%;padding:18px;max-height:88vh;overflow:auto;border-top:6px solid var(--r);text-align:center}
.wl-mod h3{margin:0 0 10px}.wl-big{font-size:44px;letter-spacing:4px;color:#e0a800}.wl-mod img.full{max-width:100%;border-radius:12px}
.wl-mod .row{display:flex;gap:8px;margin-top:12px}.wl-mod .row button{flex:1}
.wl-lng{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.wl-lng button{padding:10px 14px;border-radius:12px;border:2px solid var(--k);background:#fff;font-weight:800;cursor:pointer}
.wl-lng button.on{background:var(--r);border-color:var(--r);color:#fff}
.wl-btn{padding:11px 14px;border-radius:12px;border:0;background:var(--r);color:#fff;font-weight:800;cursor:pointer;font-size:15px}.wl-btn.k{background:var(--k)}.wl-btn.w{background:#fff;color:var(--k);border:2px solid var(--k)}
.wl-pl{max-width:640px}
.wl-pbar{display:flex;align-items:center;gap:8px;background:var(--k);color:#fff;border-radius:16px;padding:8px;border-bottom:4px solid var(--r)}
.wl-pbar b{flex:1;text-align:center;font-size:17px;line-height:1.2}.wl-pbar b small{display:block;font-size:11px;opacity:.7;font-weight:600}
.wl-pb{background:#fff;color:var(--k);border:0;border-radius:12px;padding:8px 12px;font-weight:800;cursor:pointer;white-space:nowrap;font-size:14px}
.wl-pb.hp{background:var(--r);color:#fff}.wl-pb.hp i{font-style:normal;margin-inline-start:2px}
.wl-pl .wl-board{margin-top:12px;background:repeating-linear-gradient(45deg,#f7f7f7 0 14px,#efefef 14px 28px);border:2px solid #e3e3e3;border-radius:18px;padding:14px 8px;min-height:300px;align-items:center}
.wl-pl .wl-grid{gap:4px}
.wl-pl .wl-c{background:var(--k);border-radius:5px;cursor:pointer;color:#fff;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.wl-pl .wl-c.ok{background:#fff;color:var(--k);border:2px solid var(--k)}.wl-pl .wl-c.rv{background:var(--y);color:var(--k)}
.wl-pl .wl-c.sel{background:var(--r)!important;color:#fff}.wl-pl .wl-c.fl{animation:wl-fl 1.1s}
@keyframes wl-fl{0%,60%{background:#2ecc71;color:#fff;transform:scale(1.1)}}
.wl-pl .wl-c .pic{font-size:9px;top:1px}
.wl-pl .wl-grid{touch-action:none;-webkit-user-select:none;user-select:none}
.wl-pl .wl-c{transition:transform .12s cubic-bezier(.2,.9,.3,1.4),background-color .1s,box-shadow .12s;-webkit-tap-highlight-color:transparent}
.wl-pl .wl-c.drg{background:var(--r)!important;color:#fff;transform:scale(1.16);z-index:2;box-shadow:0 6px 14px rgba(200,16,46,.45)}
.wl-pl .wl-c.drg.go{transform:scale(1.24)}
.wl-pl .wl-grid.dragging .wl-c:not(.drg){opacity:.8}
.wl-pl .wl-c.wait{color:transparent!important}
.wl-fly{position:fixed;z-index:10001;pointer-events:none;display:flex;align-items:center;justify-content:center;font-weight:900;border-radius:9px;background:#0a7a2f;color:#fff;box-shadow:0 8px 20px rgba(0,0,0,.3);transform-origin:center;will-change:transform}
.wl-pl .wl-grid.hint .wl-c.sel{animation:wl-hint 1.6s ease-in-out infinite;animation-delay:var(--hd,0ms)}
@keyframes wl-hint{0%,55%,100%{transform:none}25%{transform:scale(1.16) translateY(-3px);box-shadow:0 6px 12px rgba(200,16,46,.4)}}
@media(prefers-reduced-motion:reduce){.wl-pl .wl-grid.hint .wl-c.sel{animation:none}}
.wl-hint{text-align:center;font-weight:800;margin-top:10px;color:#444}
.wl-mascot{display:flex;align-items:center;gap:12px;margin:14px auto 0;max-width:460px}
.wl-mwrap{position:relative;display:inline-block;flex:0 0 auto;line-height:0}
.wl-mav{width:72px;height:72px;border-radius:50%;border:3px solid var(--r);object-fit:cover;background:#fff;cursor:pointer;box-shadow:0 6px 16px rgba(200,16,46,.3)}
.wl-mwrap.m-idle>img{animation:wl-idle 3.2s ease-in-out infinite}
.wl-mwrap.m-happy>img{animation:wl-happy .8s ease 2}
.wl-mwrap.m-sad>img{animation:wl-sad 1.3s ease forwards;filter:saturate(.55) brightness(.95)}
.wl-mwrap.m-win>img{animation:wl-win 1s ease 3}
.wl-mwrap.m-happy::after{content:'✨';position:absolute;top:-8px;inset-inline-end:-8px;font-size:22px;animation:wl-pop .8s ease 2}
.wl-mwrap.m-win::after{content:'🏆';position:absolute;top:-12px;inset-inline-end:-10px;font-size:26px;animation:wl-pop .8s ease 3}
.wl-mwrap.m-sad::after{content:'💧';position:absolute;top:10px;inset-inline-start:-4px;font-size:16px;animation:wl-tear 1.3s ease-in 2}
@keyframes wl-idle{50%{transform:translateY(-3px) rotate(-2deg)}}
@keyframes wl-happy{30%{transform:translateY(-12px) scale(1.1) rotate(-6deg)}65%{transform:translateY(0) rotate(6deg)}}
@keyframes wl-sad{20%{transform:rotate(-9deg) translateY(2px)}40%{transform:rotate(7deg) translateY(3px)}60%{transform:rotate(-4deg) translateY(4px)}100%{transform:rotate(0) translateY(3px)}}
@keyframes wl-win{30%{transform:translateY(-16px) scale(1.15)}70%{transform:translateY(0) rotate(360deg)}}
@keyframes wl-pop{0%{transform:scale(0)}50%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes wl-tear{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(22px)}}
.wl-bub{position:relative;flex:1;background:#fff;border:2px solid var(--k);border-radius:16px;padding:10px 12px;font-weight:800;font-size:15px;line-height:1.5}
.wl-bub small{display:block;font-weight:600;font-size:12px;color:#777;margin-top:2px}
.wl-bub::before{content:'';position:absolute;top:50%;inset-inline-start:-9px;margin-top:-8px;border:8px solid transparent;border-inline-end-color:var(--k);border-inline-start:0}
.wl-mwrap.sm>img{width:38px;height:38px}
.wl-card{margin:14px auto 0;max-width:420px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.18);border:2px solid var(--k)}
.wl-card-h{background:var(--k);color:#fff;text-align:center;font-weight:800;padding:8px;font-size:15px;border-bottom:3px solid var(--r)}
.wl-card-img{position:relative;background:#eee}.wl-card-img img{display:block;width:100%;height:230px;object-fit:cover;cursor:zoom-in}
.wl-card-img .wl-cred{position:absolute;bottom:0;left:0;right:0;margin:0;padding:2px 6px;background:rgba(0,0,0,.45);color:#fff;font-size:10px;direction:ltr}
.wl-card-q{padding:10px 12px;font-weight:800;font-size:17px;text-align:center;line-height:1.5}
.wl-card-t{background:var(--r);color:#fff;min-height:170px;display:flex;align-items:center;justify-content:center;text-align:center;padding:18px;font-size:21px;font-weight:800;line-height:1.6}
.wl-card-f{display:flex;border-top:2px solid var(--k)}.wl-card-f button{flex:1;border:0;background:#fff;padding:11px 6px;font-weight:800;cursor:pointer;font-size:14px;color:var(--k)}
.wl-card-f button+button{border-inline-start:2px solid var(--k)}.wl-card-f button:active{background:#ffe9ec}
.wl-pl .wl-slots{margin:16px 0 4px}.wl-pl .wl-slot{background:var(--k);color:#fff;border:0;border-radius:8px;width:44px;height:46px}
.wl-pl .wl-slot.in{background:#fff;color:var(--k);border:3px solid var(--k)}.wl-pl .wl-slot.lk,.wl-pl .wl-slot.rv{background:var(--y);color:var(--k)}
.wl-pl .wl-slot.ok{background:#0a7a2f}
.wl-pl .wl-bank{max-width:520px;margin:6px auto 0;gap:6px}.wl-pl .wl-t{background:var(--r);box-shadow:0 3px 0 #7a0a1c;height:46px;border-radius:9px}
@media(max-width:520px){.wl-pl .wl-slot{width:36px;height:42px}.wl-pl .wl-t{height:42px;font-size:19px;padding:0}.wl-card-img img{height:200px}.wl-pb{padding:7px 9px;font-size:13px}.wl-card-t{font-size:19px;min-height:150px}}
.wl-ask{margin-top:12px;background:var(--k);color:#fff;border:0;border-radius:999px;padding:5px 18px;padding-inline-start:6px;font-weight:800;cursor:pointer;font-size:15px;box-shadow:0 3px 0 var(--r);display:inline-flex;align-items:center;gap:8px}
.wl-ask img{width:38px;height:38px;border-radius:50%;border:2px solid var(--r);object-fit:cover;background:#fff}
.wl-ai-h{margin:0 0 8px;display:flex;align-items:center;gap:10px}.wl-ai-h img{width:58px;height:58px;border-radius:50%;border:3px solid var(--r);object-fit:cover}.wl-ai-snd{margin-inline-start:auto;border:0;background:#f3f3f3;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer;flex:none}.wl-ai-h img.talk{animation:wl-talk .5s ease-in-out infinite alternate;box-shadow:0 0 0 4px rgba(200,16,46,.25)}@keyframes wl-talk{from{transform:scale(1)}to{transform:scale(1.07)}}
.wl-ai-log .bw{display:flex;gap:6px;align-items:flex-end;align-self:flex-start;max-width:92%}.wl-ai-log .bw img{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:0 0 30px;border:2px solid var(--r)}.wl-ai-log .bw .b{max-width:none}
.wl-mod>div.wl-ai{max-width:520px;text-align:start}.wl-ai-q{background:#f4f4f4;border-radius:10px;padding:8px 10px;font-weight:700;font-size:14px}
.wl-ai-log{height:min(46vh,340px);overflow:auto;display:flex;flex-direction:column;gap:8px;margin:10px 0;padding:4px}
.wl-ai-log .u,.wl-ai-log .b{max-width:86%;padding:9px 12px;border-radius:14px;line-height:1.6;white-space:pre-wrap;font-size:15px}
.wl-ai-log .b{background:#111;color:#fff;align-self:flex-start;border-end-start-radius:4px}.wl-ai-log .u{background:#ffe9ec;color:#111;align-self:flex-end;border-end-end-radius:4px}
.wl-ai-log .dots{opacity:.7}.wl-ai-chips{display:flex;gap:6px;flex-wrap:wrap}.wl-ai-chips button{border:2px solid var(--r);background:#fff;color:var(--r);border-radius:999px;padding:6px 10px;font-weight:800;cursor:pointer;font-size:13px}
.wl-ai-f{display:flex;gap:6px;margin-top:8px}.wl-ai-f input{flex:1;min-width:0;border:2px solid #111;border-radius:12px;padding:10px;font:inherit}
.wl-credits{text-align:start;font-size:12px;direction:ltr}.wl-credits div{padding:4px 0;border-bottom:1px solid #eee}
.wl-sub{display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap}
@media(max-width:520px){.wl-top{gap:6px;padding:8px}.wl-top img.lg{width:42px;height:42px}.wl-chip{padding:4px 7px;font-size:12px}.wl-ib{min-width:36px;height:36px;padding:0 6px}.wl-slot{width:34px;height:42px;font-size:19px}.wl-t{height:44px;font-size:19px}.wl-top h2{font-size:16px}.wl-g{min-height:118px}}
`;
    document.head.appendChild(st);
  }

  function mount(root, host) {
    host = host || {};
    css();
    const DATA = window.W777_WL || {};
    const gen = ++GEN;
    const alive = () => gen === GEN && root.isConnected;
    // التقدم والنقط ديال كل حساب بوحدو (جوج مشتركين فنفس التيليفون ما يتخلطوش)
    const SK = host.uid ? LS + ':' + host.uid : LS;
    let S = load(SK);
    if (host.uid && !Object.keys(S).length) { const o = load(LS); if (!o.owner || o.owner === host.uid) S = o; }
    if (host.uid) S.owner = host.uid;
    S.lang = S.lang && DATA[S.lang] ? S.lang : 'ar';
    if (S.helps == null) S.helps = START_HELPS;
    S.prog = S.prog || {};
    S.pts = S.pts || 0;
    let view = { name: 'home' };
    let play = null; // { gi, si, sel, cur:{slots, used}, msg }
    // الوكيل: منير بلباس اللعبة، ولا الوكيل اللي ختارو المشترك (الاسم والصورة) داخل التطبيق
    const AV = host.agentPhoto || MOUNIR;
    const AGN = host.agentName ? String(host.agentName).slice(0, 40) : '';
    const TX = {};
    const L = () => {
      if (!AGN) return T[S.lang];
      if (!TX[S.lang]) { TX[S.lang] = {}; Object.entries(T[S.lang]).forEach(([k, v]) => { TX[S.lang][k] = typeof v === 'string' ? v.replace(/منير|Mounir/g, () => AGN) : v; }); }
      return TX[S.lang];
    };
    const lang = () => S.lang;
    const groups = () => DATA[S.lang] || [];
    const prog = () => (S.prog[S.lang] = S.prog[S.lang] || {});
    const key = (gi, si) => gi + '-' + si;
    const save = () => { if (gen === GEN) store(SK, S); };
    const dir = () => (S.lang === 'ar' ? 'rtl' : 'ltr');

    const stageDone = (gi, si) => !!(prog()[key(gi, si)] || {}).done;
    const groupDone = gi => groups()[gi].s.every((_, si) => stageDone(gi, si));
    const groupOpen = gi => gi === 0 || groupDone(gi - 1);
    const stageOpen = (gi, si) => groupOpen(gi) && (si === 0 || stageDone(gi, si - 1));
    const totalStars = () => Object.values(prog()).reduce((a, p) => a + (p.stars || 0), 0);

    function modal(html, onReady) {
      const m = document.createElement('div');
      m.className = 'wl-mod';
      m.dir = dir();
      m.innerHTML = `<div>${html}</div>`;
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) m.remove(); });
      document.body.appendChild(m);
      if (onReady) onReady(m);
      return m;
    }
    function top(sub, backBtn) {
      return `<div class="wl-top">${backBtn ? `<button class="wl-ib w" data-back aria-label="${esc(L().back)}">${S.lang === 'ar' ? '➜' : '←'}</button>` : ''}
        <img class="lg" src="${esc(host.logo || 'icons/hub/games.webp?v=14')}" alt="">
        <h2>${esc(L().title)}<small>${esc(sub || '')}</small></h2>
        <span class="wl-chip" title="${esc(L().stars)}">⭐ ${totalStars()}</span>
        <span class="wl-chip" title="${esc(L().helps)}">💡 ${S.helps}</span>
        <button class="wl-ib" data-set aria-label="${esc(L().settings)}">⚙️</button></div>`;
    }
    function bindTop() {
      const b = root.querySelector('[data-back]');
      if (b) b.onclick = () => { view = { name: 'home' }; play = null; render(); };
      root.querySelector('[data-set]').onclick = settings;
    }

    function settings() {
      modal(`<h3>⚙️ ${esc(L().settings)}</h3><p style="margin:4px 0 8px;font-weight:800">${esc(L().lang)}</p>
        <div class="wl-lng">${Object.keys(T).filter(k => DATA[k]).map(k => `<button data-l="${k}" class="${k === S.lang ? 'on' : ''}">${LANG_NAMES[k]}</button>`).join('')}</div>
        <div class="row"><button class="wl-btn w" data-how>❓ ${esc(L().how)}</button><button class="wl-btn w" data-cr>📷 ${esc(L().credits)}</button></div>
        <div class="row"><button class="wl-btn k" data-x>${esc(L().close)}</button></div>`, m => {
        m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; save(); m.remove(); view = { name: 'home' }; play = null; render(); });
        m.querySelector('[data-how]').onclick = () => { m.remove(); howTo(); };
        m.querySelector('[data-cr]').onclick = () => { m.remove(); credits(); };
      });
    }
    const howTo = () => modal(`<h3>❓ ${esc(L().how)}</h3><p style="text-align:start;line-height:1.8">${esc(L().howTxt)}</p><div class="row"><button class="wl-btn" data-x>${esc(L().play)}</button></div>`);
    function credits() {
      const C = DATA.credits || {};
      modal(`<h3>📷 ${esc(L().credits)}</h3><div class="wl-credits">${Object.keys(C).sort().map(k => { const c = C[k]; return `<div><b>${esc(k)}</b> — ${esc(c.by || '?')} · ${esc(c.lic || '')}${c.page ? ` · <a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>` : ''}</div>`; }).join('') || '—'}</div><div class="row"><button class="wl-btn k" data-x>${esc(L().close)}</button></div>`);
    }

    /* ---------- الرئيسية: المجموعات ---------- */
    function cover(g) {
      for (const st of g.s) for (const w of st.w) if (w[2]) return w[2];
      return '';
    }
    function home() {
      const gs = groups();
      root.innerHTML = `<div class="wl" dir="${dir()}">${top(L().groups)}
        <div class="wl-groups">${gs.map((g, gi) => {
          const n = g.s.length, d = g.s.filter((_, si) => stageDone(gi, si)).length, img = cover(g);
          return `<button class="wl-g ${groupOpen(gi) ? '' : 'wl-lock'}" data-g="${gi}" style="${img ? `background-image:url('${IMG}${esc(img)}.webp')` : ''}">
            <span class="ov"></span><span class="em">${(GROUPS[g.g] || ['🎲'])[0]}</span>
            <span class="in"><b>${esc(gName(g.g, S.lang))}</b><span class="meta">${d}/${n} · ⭐ ${g.s.reduce((a, _, si) => a + ((prog()[key(gi, si)] || {}).stars || 0), 0)}/${n * 3}</span>
            <span class="wl-bar"><i style="width:${Math.round(d / n * 100)}%"></i></span></span></button>`;
        }).join('')}</div>
        ${gs.length && gs.every((_, gi) => groupDone(gi)) ? `<div class="wl-panel" style="text-align:center;font-weight:900">${esc(L().allDone)}</div>` : ''}
        <div class="wl-sub"><button class="wl-btn w" data-how>❓ ${esc(L().how)}</button>${host.shareUrl ? `<button class="wl-btn k" data-share>📤 ${esc(L().share)}</button>` : ''}
          <span class="wl-chip" style="border:2px solid #111">🏅 ${S.pts} ${esc(L().pts)}</span></div>
        <div class="wl-panel" id="wl-board"><h3>🏆 ${esc(L().board)}</h3><div class="muted">${host.loadBoard ? '…' : esc(L().noBoard)}</div></div></div>`;
      bindTop();
      root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
        const gi = +b.dataset.g;
        if (!groupOpen(gi)) return toast(L().locked);
        startStage(gi, curStage(gi)); // دخول مباشر للمرحلة الجاية (بلا صفحة الأرقام)
      });
      root.querySelector('[data-how]').onclick = howTo;
      const sh = root.querySelector('[data-share]');
      if (sh) sh.onclick = share;
      if (!S.seenHow) { S.seenHow = 1; save(); howTo(); }
      board();
    }
    async function board() {
      const el = root.querySelector('#wl-board > div');
      if (!el || !host.loadBoard) return;
      try {
        const rows = await host.loadBoard();
        if (!Array.isArray(rows)) throw new Error('x');
        el.className = '';
        el.innerHTML = rows.length ? rows.map(r => `<div class="wl-rank ${r.me ? 'me' : ''}"><b>${r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : '#' + esc(r.rank)}</b><span>${esc(r.name)}${r.me ? ` (${esc(L().me)})` : ''}</span><strong>${esc(r.points)}</strong></div>`).join('') : esc(L().empty);
      } catch (e) { el.textContent = '—'; }
    }
    function share() {
      const url = host.shareUrl, txt = L().shareTxt;
      if (navigator.share) navigator.share({ title: L().title, text: txt, url }).catch(() => {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(txt + '\n' + url), '_blank', 'noopener');
    }

    // المرحلة اللي غادي يلعب: أول وحدة ما سالاتش، ولا الأخيرة إلا سالاهم كاملين
    function curStage(gi) {
      const g = groups()[gi], i = g.s.findIndex((_, si) => !stageDone(gi, si));
      return i >= 0 ? i : g.s.length - 1;
    }
    /* ---------- المراحل ---------- */
    function group() {
      const gi = view.gi, g = groups()[gi];
      const cur = g.s.findIndex((_, si) => !stageDone(gi, si));
      root.innerHTML = `<div class="wl" dir="${dir()}">${top(gName(g.g, S.lang), true)}
        <div class="wl-stages">${g.s.map((_, si) => {
          const p = prog()[key(gi, si)] || {}, open = stageOpen(gi, si);
          return `<button class="wl-s ${p.done ? 'done' : ''} ${si === cur ? 'cur' : ''} ${open ? '' : 'wl-lock'}" data-s="${si}">${si + 1}<small>${p.done ? '★'.repeat(p.stars || 1) + '☆'.repeat(3 - (p.stars || 1)) : open ? '' : '🔒'}</small></button>`;
        }).join('')}</div></div>`;
      bindTop();
      root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
        const si = +b.dataset.s;
        if (!stageOpen(gi, si)) return toast(L().lockedStage);
        startStage(gi, si);
      });
    }

    /* ---------- اللعب ---------- */
    function stateOf(gi, si) {
      const k = key(gi, si), p = prog();
      p[k] = p[k] || {};
      const st = p[k];
      st.sol = st.sol || {};   // idx -> 1
      st.rev = st.rev || {};   // idx -> [positions]
      st.rm = st.rm || {};     // idx -> [bank positions]
      st.used = st.used || 0;  // مساعدات مستعملة
      return st;
    }
    function startStage(gi, si) {
      view = { name: 'play', gi, si };
      const st = stateOf(gi, si);
      play = { gi, si, sel: -1, open: false };
      const stage = groups()[gi].s[si];
      const first = stage.w.findIndex((_, i) => !st.sol[i]);
      if (first >= 0 && !st.done) select(first, true);
      render();
    }
    const stageObj = () => groups()[play.gi].s[play.si];
    const cells = w => Array.from(w[6]).map((ch, i) => [w[5] === 'a' ? w[3] : w[3] + i, w[5] === 'a' ? w[4] + i : w[4], ch]);
    function known() {
      const st = stateOf(play.gi, play.si), m = new Map();
      stageObj().w.forEach((w, i) => {
        const rv = st.rev[i] || [];
        cells(w).forEach(([r, c, ch], p) => { if (st.sol[i]) m.set(r + ',' + c, { ch, ok: 1 }); else if (rv.includes(p) && !m.has(r + ',' + c)) m.set(r + ',' + c, { ch, rv: 1 }); });
      });
      return m;
    }
    function bankOf(i) {
      const w = stageObj().w[i], word = Array.from(w[6]);
      const n = word.length, size = n <= 10 ? 14 : n <= 12 ? 16 : 18;
      const r = rng(S.lang + key(play.gi, play.si) + ':' + i + w[6]);
      const pool = Array.from(ALPHA[S.lang]);
      const out = word.slice();
      while (out.length < size) out.push(pool[Math.floor(r() * pool.length)]);
      for (let k = out.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
      return out;
    }
    function select(i, silent) {
      const st = stateOf(play.gi, play.si), w = stageObj().w[i];
      play.sel = i; play.msg = ''; play.open = !silent; play.mood = '';
      const kn = known(), cs = cells(w);
      const bank = bankOf(i), used = new Array(bank.length).fill(false);
      (st.rm[i] || []).forEach(b => { used[b] = 'gone'; });
      const slots = cs.map(([r, c, ch], p) => {
        const k = kn.get(r + ',' + c);
        if (st.sol[i]) return { ch, lock: 'ok' };
        if (k) {
          const b = bank.findIndex((x, bi) => x === ch && !used[bi]);
          if (b >= 0) used[b] = true;
          return { ch, lock: k.rv && (st.rev[i] || []).includes(p) ? 'rv' : 'lk', b };
        }
        return null;
      });
      play.bank = bank; play.used = used; play.slots = slots;
      if (!silent) render();
    }
    function tap(bi) {
      if (play.used[bi]) return;
      const p = play.slots.findIndex(s => !s);
      if (p < 0) return;
      play.used[bi] = true;
      play.slots[p] = { ch: play.bank[bi], b: bi };
      if (play.slots.every(Boolean)) return check();
      play.msg = '';
      if (!paintPlay(p)) render();
    }
    function untap(p) {
      const s = play.slots[p];
      if (!s || s.lock) return;
      play.used[s.b] = false;
      play.slots[p] = null;
      play.msg = '';
      if (!paintPlay()) render();
    }
    // مكان كل حرف فالخانات قبل ما تتسد البطاقة
    function grabFly() {
      return Array.from(root.querySelectorAll('.wl-slots[dir] .wl-slot')).map(el => ({ ch: el.textContent, r: el.getBoundingClientRect() }));
    }
    // الحروف كيطيرو وحدة بوحدة لخاناتها فالشبكة (الخانة كتبان فارغة حتى يوصلها الحرف)
    function flyTo(i, from) {
      if (!from || !from.length || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const grid = root.querySelector('.wl-grid'); if (!grid) return;
      cells(stageObj().w[i]).forEach(([r, c], n) => {
        const el = grid.querySelector(`[data-k="${r},${c}"]`), a = from[n]; if (!el || !a) return;
        const b = el.getBoundingClientRect();
        el.classList.add('wait');
        const f = document.createElement('div');
        f.className = 'wl-fly'; f.textContent = a.ch;
        f.style.cssText = `left:${a.r.left}px;top:${a.r.top}px;width:${a.r.width}px;height:${a.r.height}px;font-size:${Math.round(a.r.height * 0.5)}px`;
        document.body.appendChild(f);
        const dx = b.left - a.r.left + (b.width - a.r.width) / 2, dy = b.top - a.r.top + (b.height - a.r.height) / 2, k = b.width / a.r.width;
        const an = f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(${(1 + k) / 2 + 0.15})`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: 1 }], { duration: 520, delay: n * 55, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
        an.onfinish = () => { f.remove(); el.classList.remove('wait'); };
        setTimeout(() => { if (f.isConnected) { f.remove(); el.classList.remove('wait'); } }, 1600 + n * 55);
      });
    }
    function check() {
      const st = stateOf(play.gi, play.si), w = stageObj().w[play.sel];
      const guess = play.slots.map(s => s.ch).join('');
      if (guess === w[6]) {
        st.sol[play.sel] = 1;
        save();
        play.msg = '✓ ' + L().good; play.mood = 'happy';
        play.msgCls = 'okm';
        const stg = stageObj();
        const fly = grabFly(), solvedI = play.sel;
        if (stg.w.every((_, i) => st.sol[i])) { play.open = false; play.flash = play.sel; play.mood = 'win'; render(); flyTo(solvedI, fly); return finishStage(); }
        // السؤال الموالي اللي باقي
        const nxt = stg.w.findIndex((_, i) => i > play.sel && !st.sol[i]);
        const pick = nxt >= 0 ? nxt : stg.w.findIndex((_, i) => !st.sol[i]);
        const msg = play.msg, done = play.sel;
        select(pick, true);
        play.msg = msg; play.msgCls = 'okm'; play.flash = done; play.mood = 'happy';
        render();
        flyTo(done, fly);
        return;
      }
      play.msg = L().wrong; play.msgCls = 'bad'; play.mood = 'sad';
      play.slots = play.slots.map(s => (s && s.lock ? s : null));
      play.used = play.used.map((u, bi) => (u === 'gone' ? u : play.slots.some(s => s && s.b === bi)));
      render();
      const sl = root.querySelector('.wl-slots');
      if (sl) { sl.classList.add('wl-shake'); }
      if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) { /* */ }
    }
    function useHelp(kind) {
      const st = stateOf(play.gi, play.si), i = play.sel;
      if (i < 0 || st.sol[i]) return;
      if (S.helps <= 0) return toast(L().noHelps);
      const w = stageObj().w[i], word = Array.from(w[6]);
      if (kind === 'rm') {
        // حرف زايد ماشي من الجواب
        const need = {};
        word.forEach(ch => { need[ch] = (need[ch] || 0) + 1; });
        const cnt = {};
        const extra = [];
        play.bank.forEach((ch, bi) => { cnt[ch] = (cnt[ch] || 0) + 1; if (cnt[ch] > (need[ch] || 0) && play.used[bi] !== 'gone') extra.push(bi); });
        const cand = extra.filter(bi => !play.used[bi]);
        if (!cand.length) return;
        const bi = cand[0];
        st.rm[i] = (st.rm[i] || []).concat(bi);
        play.used[bi] = 'gone';
      } else {
        const p = play.slots.findIndex(s => !s || !s.lock);
        if (p < 0) return;
        if (play.slots[p]) { play.used[play.slots[p].b] = false; }
        st.rev[i] = (st.rev[i] || []).concat(p);
        const b = play.bank.findIndex((x, bi) => x === word[p] && !play.used[bi]);
        if (b >= 0) play.used[b] = true;
        play.slots[p] = { ch: word[p], lock: 'rv', b };
        // إلا كان الحرف مستعمل فخانة أخرى غالطة، نحيدوها
        if (b < 0) {
          const q = play.slots.findIndex((s, k) => s && !s.lock && k !== p && s.ch === word[p]);
          if (q >= 0) { play.slots[q] = null; }
        }
      }
      S.helps--; st.used++;
      save();
      if (play.slots.every(Boolean)) return check();
      render();
    }
    function finishStage() {
      const st = stateOf(play.gi, play.si), stg = stageObj();
      const stars = st.used === 0 ? 3 : st.used <= 2 ? 2 : 1;
      const first = !st.done;
      const prevStars = st.stars || 0;
      st.done = true;
      st.stars = Math.max(prevStars, stars);
      let pts = 0, bonus = 0;
      if (first) {
        pts = Math.min(300, stg.w.length * 10 + stars * 10);
        bonus = 1 + (stars === 3 ? 1 : 0);
        S.helps += bonus;
        S.pts += pts;
        S.pend = (S.pend || 0) + pts;
        S.pendN = (S.pendN || 0) + 1;
      }
      save();
      flush();
      const g = groups()[play.gi];
      const hasNext = play.si + 1 < g.s.length || play.gi + 1 < groups().length;
      modal(`<h3>🎉 ${esc(L().stageDone)} — ${esc(L().puzzle)} ${play.si + 1}</h3>
        <div class="wl-big">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        ${first ? `<p style="font-weight:800">${esc(L().earned)}: +${pts} ${esc(L().pts)} · +${bonus} 💡</p>` : ''}
        <div class="row"><button class="wl-btn w" data-gl>${esc(L().toGroup)}</button>${hasNext ? `<button class="wl-btn" data-nx>${esc(L().next)} ➜</button>` : ''}</div>`, m => {
        m.querySelector('[data-gl]').onclick = () => { m.remove(); view = { name: 'home' }; play = null; render(); };
        const nx = m.querySelector('[data-nx]');
        if (nx) nx.onclick = () => {
          m.remove();
          if (play.si + 1 < g.s.length) startStage(play.gi, play.si + 1);
          else startStage(play.gi + 1, 0);
        };
      });
    }
    // النقط كتتصيفط للترتيب بلا ما نفوتو حد السيرفر (45 ثانية بين كل إرسال)
    let flushT = null, flushE = 0;
    async function flush() {
      if (!host.onFinish || !S.pend || !alive()) return;
      const wait = 47000 - (Date.now() - (S.lastSub || 0));
      if (wait > 0) { clearTimeout(flushT); flushT = setTimeout(flush, wait); return; }
      const p = Math.min(300, S.pend), n = S.pendN || 1;
      try {
        S.lastSub = Date.now(); save();
        const r = await host.onFinish({ points: p, words: n });
        if (r && (r.code || r.message) && !r.points) throw new Error(r.message || 'x');
        S.pend -= p; S.pendN = 0; flushE = 0; save();
        toast(L().saved);
        if (S.pend > 0) { flushT = setTimeout(flush, 47000); }
      } catch (e) { flushE++; flushT = setTimeout(flush, Math.min(600000, 60000 * flushE)); } // كل مرة كنتسناو كثر (حتى 10 دقايق)
    }

    // تلميح: من بعد 6 ثواني بلا حركة فالشبكة، شريط الكلمة المقترحة كيتنطط (حتى يلمس اللاعب الشبكة)
    let hintT = null;
    function armHint() {
      clearTimeout(hintT);
      const grid = root.querySelector('.wl-grid'); if (!grid) return;
      grid.querySelectorAll('.wl-c.sel').forEach((el, n) => el.style.setProperty('--hd', (n * 70) + 'ms'));
      hintT = setTimeout(() => { if (grid.isConnected && !grid.classList.contains('dragging')) grid.classList.add('hint'); }, 6000);
      const stop = () => { clearTimeout(hintT); grid.classList.remove('hint'); };
      grid.addEventListener('pointerdown', stop, { once: true });
    }
    // سحب الشريط: كنسحبو الصبع على خانات الكلمة (أفقي ولا عمودي)، الشريط كيكبر شوية مع السحب، وملي نطلقو كتحل الكلمة
    function bindDrag(grid, stg, st) {
      if (!grid) return;
      const at = new Map(); // «r,c» ← العنصر
      grid.querySelectorAll('.wl-c').forEach(el => at.set(el.dataset.k, el));
      const rc = k => k.split(',').map(Number);
      const wordsAt = k => stg.w.map((x, i) => i).filter(i => cells(stg.w[i]).some(([r, c]) => r + ',' + c === k));
      let d = null, lit = [];
      const light = i => {
        lit.forEach(el => el.classList.remove('drg'));
        lit = i == null ? [] : cells(stg.w[i]).map(([r, c]) => at.get(r + ',' + c)).filter(Boolean);
        lit.forEach((el, n) => { el.style.transitionDelay = (n * 14) + 'ms'; el.classList.add('drg'); });
      };
      // الكلمة اللي كتبدا من الخانة: حسب الاتجاه (a = أفقي، d = عمودي)، والأولوية للي مازال ما تحلاتش
      const pick = (k, dirn) => {
        let h = wordsAt(k);
        if (dirn) { const f = h.filter(i => stg.w[i][5] === dirn); if (f.length) h = f; }
        if (!h.length) return null;
        let i = h.find(x => !st.sol[x] && x !== play.sel);
        if (i == null) i = h.find(x => !st.sol[x]);
        return i == null ? h[0] : i;
      };
      const cellAt = (x, y) => { const el = document.elementFromPoint(x, y); const c = el && el.closest && el.closest('.wl-c'); return c && grid.contains(c) ? c : null; };
      grid.addEventListener('pointerdown', e => {
        const c = e.target.closest('.wl-c'); if (!c) return;
        e.preventDefault();
        try { grid.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        d = { k: c.dataset.k, id: e.pointerId, i: pick(c.dataset.k, null), moved: false };
        grid.classList.add('dragging');
        light(d.i);
      });
      grid.addEventListener('pointermove', e => {
        if (!d || e.pointerId !== d.id) return;
        const c = cellAt(e.clientX, e.clientY); if (!c || c.dataset.k === d.k && !d.moved) return;
        const [r0, c0] = rc(d.k), [r1, c1] = rc(c.dataset.k);
        if (r1 === r0 && c1 === c0) return;
        d.moved = true;
        const dirn = Math.abs(c1 - c0) >= Math.abs(r1 - r0) ? 'a' : 'd';
        const i = pick(d.k, dirn);
        if (i !== d.i) { d.i = i; light(i); }
      });
      const end = e => {
        if (!d || (e && e.pointerId !== d.id)) return;
        const i = d.i; d = null;
        grid.classList.remove('dragging');
        if (i == null) { light(null); return; }
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (er) { /* */ }
        lit.forEach(el => el.classList.add('go'));
        setTimeout(() => select(i), 90); // الشريط كيبان كيتنطط شوية ومن بعد كتحل البطاقة
      };
      grid.addEventListener('pointerup', end);
      grid.addEventListener('pointercancel', () => { d = null; grid.classList.remove('dragging'); light(null); });
    }
    // الحروف: كنبدلو غير الخانات والزر المعني (بلا ما نعاودو نرسمو البطاقة والصورة) — أخف وأسرع
    function paintPlay(popAt) {
      const box = root.querySelector('.wl-slots[dir]'), bank = root.querySelector('.wl-bank');
      if (!box || !bank) return false;
      play.slots.forEach((sl, p) => {
        const el = box.querySelector(`[data-p="${p}"]`); if (!el) return;
        el.className = 'wl-slot ' + (sl ? (sl.lock ? sl.lock : 'in') : '') + (p === popAt ? ' pop' : '');
        el.textContent = sl ? sl.ch : '';
      });
      bank.querySelectorAll('[data-b]').forEach(b => { const u = play.used[+b.dataset.b]; b.classList.toggle('used', !!u && u !== 'gone'); b.classList.toggle('gone', u === 'gone'); });
      const m = root.querySelector('.wl-msg'); if (m) { m.textContent = ''; m.className = 'wl-msg'; }
      return true;
    }
    function playView() {
      const st = stateOf(play.gi, play.si), stg = stageObj();
      const kn = known(), H = stg.H, W = stg.W, rtl = S.lang === 'ar';
      const nSol = Object.keys(st.sol).length;
      const bar = `<div class="wl-pbar"><button class="wl-pb" data-pback>${S.lang === 'ar' ? '' : '↩ '}${esc(L().back)}${S.lang === 'ar' ? ' ↪' : ''}</button>
        <b>${esc(L().puzzle)} ${play.si + 1}<small>${esc(gName(groups()[play.gi].g, S.lang))} · ${nSol}/${stg.w.length}</small></b>
        <button class="wl-pb hp" data-hinfo title="${esc(L().helps)}">💡 ${S.helps} <i>⊕</i></button></div>`;
      const w = play.open && play.sel >= 0 ? stg.w[play.sel] : null;
      if (!w) {
        // الشبكة فالشاشة كاملة (بحال وصلة)
        const selCells = new Set(play.sel >= 0 && !st.sol[play.sel] ? cells(stg.w[play.sel]).map(([r, c]) => r + ',' + c) : []);
        const flash = new Set(play.flash != null ? cells(stg.w[play.flash]).map(([r, c]) => r + ',' + c) : []);
        const picAt = new Map();
        stg.w.forEach((x, i) => { if (x[2] && !st.sol[i]) picAt.set(x[3] + ',' + x[4], 1); });
        const all = new Set();
        stg.w.forEach(x => cells(x).forEach(([r, c]) => all.add(r + ',' + c)));
        const maxW = Math.min(root.clientWidth || 360, 760) - 24;
        const cs = Math.max(22, Math.min(46, Math.floor((maxW - W * 4) / W)));
        let grid = '';
        for (let r = 0; r < H; r++) for (let vc = 0; vc < W; vc++) {
          const c = rtl ? W - 1 - vc : vc, k = r + ',' + c;
          if (!all.has(k)) { grid += '<div></div>'; continue; }
          const kk = kn.get(k);
          grid += `<div class="wl-c ${kk && kk.ok ? 'ok' : ''} ${kk && kk.rv ? 'rv' : ''} ${selCells.has(k) ? 'sel' : ''} ${flash.has(k) ? 'fl' : ''}" data-k="${k}" style="font-size:${Math.round(cs * 0.56)}px">${picAt.has(k) ? '<span class="pic">📷</span>' : ''}${kk ? esc(kk.ch) : ''}</div>`;
        }
        play.flash = null;
        root.innerHTML = `<div class="wl wl-pl" dir="${dir()}">${bar}
          <div class="wl-board"><div class="wl-grid" style="grid-template-columns:repeat(${W},${cs}px);grid-auto-rows:${cs}px" dir="ltr">${grid}</div></div>
          <div class="wl-mascot"><span class="wl-mwrap m-${play.mood || 'idle'}"><img class="wl-mav" src="${esc(AV)}" alt="" data-askg></span>
            <div class="wl-bub">${esc(play.mood === 'happy' ? L().cheers[Object.keys(st.sol).length % L().cheers.length] : play.mood === 'win' ? L().stageDone + ' 🏆' : play.msg || L().pick)}<small>${esc(L().tapMe)}</small></div></div></div>`;
        play.mood = '';
        root.querySelector('[data-askg]').onclick = () => askMounir(play.sel >= 0 ? play.sel : 0);
        bindDrag(root.querySelector('.wl-grid'), stg, st);
        armHint();
      } else {
        // بطاقة السؤال: العنوان + الصورة/النص + كشف/حذف حرف، ومن تحت الخانات والحروف
        const C = (DATA.credits || {})[w[2]];
        const solved = st.sol[play.sel];
        const cols = play.bank ? play.bank.length / 2 : 7;
        root.innerHTML = `<div class="wl wl-pl" dir="${dir()}">${bar}
          <div class="wl-card">
            <div class="wl-card-h">${esc(w[2] ? L().whatIs : L().info)}</div>
            ${w[2] ? `<div class="wl-card-img"><img src="${IMG}${esc(w[2])}.webp" alt="" data-zoom onerror="this.parentNode.style.display='none'">${C && C.page ? `<span class="wl-cred">© ${esc(C.by || '')} · ${esc(C.lic || '')}</span>` : ''}</div><div class="wl-card-q">${esc(w[1])}</div>`
              : `<div class="wl-card-t">${esc(w[1])}</div>`}
            ${solved ? '' : `<div class="wl-card-f"><button data-h="rv">✏️ ${esc(L().reveal)}</button><button data-h="rm">🧽 ${esc(L().remove)}</button></div>`}
          </div>
          <div style="text-align:center"><button class="wl-ask" data-ask><span class="wl-mwrap sm m-${play.mood || 'idle'}"><img src="${esc(AV)}" alt=""></span>${esc(play.mood === 'sad' ? L().sad : L().ask)}</button></div>
          ${solved ? `<div class="wl-slots">${Array.from(w[6]).map(ch => `<span class="wl-slot ok">${esc(ch)}</span>`).join('')}</div>` : `
          <div class="wl-slots" dir="${dir()}">${play.slots.map((s, p) => `<span class="wl-slot ${s ? (s.lock ? s.lock : 'in') : ''}" data-p="${p}">${s ? esc(s.ch) : ''}</span>`).join('')}</div>
          <div class="wl-msg ${play.msgCls || ''}">${esc(play.msg || '')}</div>
          <div class="wl-bank" style="--n:${cols}" dir="${dir()}">${play.bank.map((ch, bi) => `<button class="wl-t ${play.used[bi] === 'gone' ? 'gone' : play.used[bi] ? 'used' : ''}" data-b="${bi}">${esc(ch)}</button>`).join('')}</div>`}
        </div>`;
        const bankEl = root.querySelector('.wl-bank'), slotsEl = root.querySelector('.wl-slots[dir]');
        if (bankEl) bankEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-b]'); if (!b) return; e.preventDefault(); tap(+b.dataset.b); });
        if (slotsEl) slotsEl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-p]'); if (!b) return; e.preventDefault(); untap(+b.dataset.p); });
        root.querySelectorAll('[data-h]').forEach(b => b.onclick = () => useHelp(b.dataset.h));
        root.querySelector('[data-ask]').onclick = () => askMounir(play.sel);
        play.mood = ''; // الحركة كتلعب مرة وحدة
        const z = root.querySelector('[data-zoom]');
        if (z) z.onclick = () => modal(`<img class="full" src="${z.src}" alt=""><div class="row"><button class="wl-btn k" data-x>${esc(L().close)}</button></div>`);
      }
      root.querySelector('[data-pback]').onclick = () => {
        if (play.open) { play.open = false; play.msg = ''; render(); return; }
        view = { name: 'home' }; play = null; render();
      };
      root.querySelector('[data-hinfo]').onclick = () => toast(L().helpsInfo);
      if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
    }

    /* ---------- منير: مساعد اللعبة بالذكاء الاصطناعي (كيشرح ويعطي الجواب) ---------- */
    const CHATS = {};
    // الصوت: منير كيتكلم فـ 2 ثواني على الأكثر من الضغطة (فالتطبيق: نفس صوت المساعد؛ فالصفحة العمومية: صوت الجهاز)
    const VKEY = 'w777_game_voice';
    const voiceOn = () => { try { return localStorage.getItem(VKEY) !== '0'; } catch (e) { return true; } };
    const SR = { ar: 'ar-SA', fr: 'fr-FR', en: 'en-US' };
    const local = (() => {
      const ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
      let pend = '', gen = 0, talk = null, idle = null, n = 0;
      const voice = tag => { const vs = speechSynthesis.getVoices(), b = tag.split('-')[0]; const f = vs.filter(v => v.lang.replace('_', '-').startsWith(b)); return f.find(v => /maged|majed|tarik|hamed|thomas|daniel|male/i.test(v.name) && !/female/i.test(v.name)) || f[0] || null; };
      const clean = t => String(t).replace(/\*\*/g, '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' ').replace(/[#*_`>|•]/g, ' ').replace(/\s+/g, ' ').trim();
      const say = (t, g) => {
        t = clean(t); if (!ok || !t || g !== gen) return;
        const tag = SR[S.lang] || 'ar-SA', u = new SpeechSynthesisUtterance(t); u.lang = tag; const v = voice(tag); if (v) u.voice = v; u.rate = 1.03;
        n++; u.onstart = () => talk && talk(); u.onend = u.onerror = () => { if (--n <= 0 && g === gen && idle) idle(); };
        speechSynthesis.speak(u);
      };
      const cut = force => { for (;;) { const re = /[.!?؟؛:](?=\s)|\n/g; let m, c = -1; while ((m = re.exec(pend))) { if (m.index >= 15) { c = m.index + 1; break; } } if (c < 0) { if (force) { c = pend.length; } else break; } if (!c) break; say(pend.slice(0, c), gen); pend = pend.slice(c); if (force) break; } };
      if (ok) { try { speechSynthesis.getVoices(); } catch (e) { /* */ } }
      return {
        unlock: () => { if (!ok) return; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* */ } },
        start: () => { gen++; pend = ''; n = 0; if (ok) { try { speechSynthesis.cancel(); } catch (e) { /* */ } try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* */ } } },
        feed: d => { pend += d; cut(false); }, flush: () => cut(true),
        stop: () => { gen++; pend = ''; if (ok) try { speechSynthesis.cancel(); } catch (e) { /* */ } },
        on: (t, i) => { talk = t; idle = i; },
      };
    })();
    const V = () => host.voice || local;
    // كيرجع النص كامل؛ onText كيتعيط مع كل جزء (البث المباشر: الكلمات كيبانو فثانية)
    async function aiCall(game, messages, onText) {
      let tk = ''; try { tk = localStorage.getItem('w777_tashkeel') || ''; } catch (e) { /* */ }
      const body = { game, messages, lang: S.lang, stream: true, tashkeel: S.lang === 'ar' && tk === 'all' }; // v284
      let res;
      if (host.askAI) res = await host.askAI(body);
      else {
        const C = window.__ALWASSET_SUPABASE__ || {};
        if (!C.url || !C.anonKey) throw new Error('cfg');
        res = await fetch(C.url.replace(/\/+$/, '') + '/functions/v1/w777-agent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.anonKey, Authorization: 'Bearer ' + C.anonKey }, body: JSON.stringify(body),
        });
      }
      if (!/event-stream/.test(res.headers.get('content-type') || '') || !res.body) { const j = await res.json().catch(() => ({})); if (j.text) onText(j.text); return j; }
      const rd = res.body.getReader(), dec = new TextDecoder();
      let buf = '', text = '';
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const line = buf.slice(0, i).split('\n').find(l => l.startsWith('data:')); buf = buf.slice(i + 2);
          if (!line) continue;
          let j; try { j = JSON.parse(line.slice(5)); } catch (e) { continue; }
          if (j.t) { text += j.t; onText(j.t); } else if (j.error) return { error: j.error };
        }
      }
      return { text };
    }
    function warm() {
      try {
        if (host.askAI) return; // فالتطبيق: التسخين كيدار ملي كيتحل التطبيق
        const C = window.__ALWASSET_SUPABASE__ || {};
        if (C.url && C.anonKey) fetch(C.url.replace(/\/+$/, '') + '/functions/v1/w777-agent', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.anonKey, Authorization: 'Bearer ' + C.anonKey }, body: '{"ping":true}' }).catch(() => {});
      } catch (e) { /* */ }
    }
    function askMounir(i) {
      warm();
      const st = stateOf(play.gi, play.si), w = stageObj().w[i], ck = S.lang + key2(i);
      const chat = CHATS[ck] = CHATS[ck] || [];
      let busy = false;
      const game = { q: w[1], a: w[0], group: gName(groups()[play.gi].g, S.lang), solved: !!st.sol[i], ...(AGN ? { name: AGN } : {}) };
      const m = modal(`<h3 class="wl-ai-h"><img src="${esc(AV)}" alt="">${esc(L().askT)}<button type="button" class="wl-ai-snd" data-snd aria-label="voice">${voiceOn() ? '🔊' : '🔇'}</button></h3><div class="wl-ai-q">❓ ${esc(w[1])}</div>
        <div class="wl-ai-log" id="wl-ai-log"></div><div class="wl-ai-chips">${L().chips.map(c => `<button type="button">${esc(c)}</button>`).join('')}</div>
        <form class="wl-ai-f" id="wl-ai-f"><input id="wl-ai-in" maxlength="400" placeholder="${esc(L().askPh)}" autocomplete="off"><button class="wl-btn">${esc(L().send)}</button></form>
        <div class="row"><button class="wl-btn k" data-x>${esc(L().close)}</button></div>`);
      m.firstElementChild.classList.add('wl-ai');
      const face = m.querySelector('.wl-ai-h img');
      V().on(() => face && face.classList.add('talk'), () => face && face.classList.remove('talk'));
      const snd = m.querySelector('[data-snd]');
      snd.onclick = () => { const on = !voiceOn(); try { localStorage.setItem(VKEY, on ? '1' : '0'); } catch (e) { /* */ } snd.textContent = on ? '🔊' : '🔇'; if (!on) V().stop(); toast(on ? L().voiceOn : L().voiceOff); };
      // ملي كتسد النافذة: الصوت كيسكت
      new MutationObserver((r, ob) => { if (!document.body.contains(m)) { V().stop(); ob.disconnect(); } }).observe(document.body, { childList: true });
      const log = m.querySelector('#wl-ai-log');
      const paint = () => {
        const bot = t => `<div class="bw"><img src="${esc(AV)}" alt=""><div class="b">${t}</div></div>`;
        log.innerHTML = bot(esc(L().aiHi)) + chat.map(x => x.role === 'user' ? `<div class="u">${esc(x.content)}</div>` : bot(esc(String(x.content).replace(/\*\*?([^*]+)\*\*?/g, '$1')))).join('') + (busy && !(chat.length && chat[chat.length - 1].role === 'assistant') ? `<div class="bw"><img src="${esc(AV)}" alt=""><div class="b dots">${esc(L().thinking)}</div></div>` : '');
        log.scrollTop = log.scrollHeight;
      };
      const send = async txt => {
        txt = String(txt || '').trim();
        if (!txt || busy) return;
        const vo = voiceOn();
        if (vo) V().start();
        const um = { role: 'user', content: txt };
        chat.push(um);
        // «شنو الجواب؟»: الجواب عندنا فاللعبة ← فوري (بلا انتظار السيرفر)
        if (txt === L().chips[0]) {
          const a = `${L().ansIs} «${w[0]}». ${L().ansMore}`;
          chat.push({ role: 'assistant', content: a }); paint();
          if (vo) { if (V().now) V().now(); V().feed(a + ' '); V().flush(); }
          return;
        }
        busy = true; paint();
        const hist = chat.slice(-12);
        while (hist.length && hist[0].role !== 'user') hist.shift(); // المحادثة ديما كتبدا بسؤال
        const drop = () => { [live, um].forEach(x => { const k = chat.indexOf(x); if (k >= 0) chat.splice(k, 1); }); };
        let live = null, raf = 0;
        try {
          const r = await aiCall(game, hist, d => {
            if (!live) { live = { role: 'assistant', content: '' }; chat.push(live); }
            live.content += d;
            if (vo) V().feed(d);
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
          });
          if (r && r.text) { if (!live) { chat.push({ role: 'assistant', content: r.text }); if (vo) V().feed(r.text + ' '); } else live.content = r.text; if (vo) V().flush(); }
          else { drop(); toast(r && r.error === 'quota' ? L().aiQuota : L().aiErr); }
        } catch (e) { drop(); toast(/quota|429/.test(String(e && e.message)) ? L().aiQuota : L().aiErr); }
        busy = false; paint();
      };
      m.querySelectorAll('.wl-ai-chips button').forEach(b => b.onclick = () => send(b.textContent));
      m.querySelector('#wl-ai-f').onsubmit = e => { e.preventDefault(); const inp = m.querySelector('#wl-ai-in'); const v = inp.value; inp.value = ''; send(v); };
      paint();
    }
    const key2 = i => key(play.gi, play.si) + ':' + i;

    let toastT;
    function toast(msg) {
      let t = document.getElementById('wl-toast');
      if (!t) { t = document.createElement('div'); t.id = 'wl-toast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:12px;z-index:10000;font-weight:800;border-bottom:3px solid #c8102e;max-width:90vw;text-align:center'; document.body.appendChild(t); }
      t.textContent = msg; t.style.display = 'block';
      clearTimeout(toastT); toastT = setTimeout(() => { t.style.display = 'none'; }, 2600);
    }

    function render() {
      if (!groups().length) { root.innerHTML = '<div class="wl">—</div>'; return; }
      if (view.name === 'group') group();
      else if (view.name === 'play' && play) playView();
      else home();
    }
    let rz;
    if (onResize) window.removeEventListener('resize', onResize);
    onResize = () => { clearTimeout(rz); rz = setTimeout(() => { if (view.name === 'play' && alive()) render(); }, 200); };
    window.addEventListener('resize', onResize);
    render();
    flush();
  }

  // فالتطبيق: ملي نخرجو من اللعبة، النوافذ ديالها كتسد
  window.addEventListener('hashchange', () => { document.querySelectorAll('.wl-mod').forEach(m => m.remove()); });
  window.W777_CW = { mount };
})();
