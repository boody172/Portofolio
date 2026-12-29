/* ============================================================
   النصوص الشخصية والقسم اللي في أول الصفحة
   ------------------------------------------------------------
   الموقع مفتوح لأي حد، فمتحطش هنا رقم موبايل أو إيميل أو CV
   أو اسم جهة شغلك. التواصل بيتم من اللينكات في "social".

   أي نص ممكن يتكتب بلغة واحدة:   "نص"
   أو بلغتين:                     { ar: "عربي", en: "English" }
   ============================================================ */

window.PROFILE = {
  name: { ar: "عبدالرحمن سامي", en: "Abdelrahman Samy" },
  role: { ar: "معماري وصانع محتوى بصري", en: "Architect & visual content creator" },

  headline: { ar: "برسم المكان، وبخليه يتحرك.", en: "I draw the space, then make it move." },
  intro: {
    ar: "معماري وصانع محتوى بصري في الدمام. تصميم ورندر وأفلام 3D، وإعلانات للبراندات.",
    en: "Architect and visual content creator in Dammam. Design, renders and 3D films, plus ads for brands.",
  },

  // المشاهد اللي في أول الصفحة. video اختياري، ولو مش موجود بتظهر الصورة بس
  // project = الـ id بتاع المشروع اللي بيتفتح منها
  hero: [
    { label: { ar: "محطة مترو", en: "Metro station" }, image: "assets/media/hero/station.jpg", video: "assets/media/hero/station.mp4", project: "egyptian-station-hall" },
    { label: { ar: "مبنى انسيابي", en: "Flowing shell" }, image: "assets/media/architecture/parametric-building-01-street-view.jpg", project: "parametric-building" },
    { label: { ar: "إعلان شموع", en: "Candle ad" }, image: "assets/media/hero/candle.jpg", video: "assets/media/hero/candle.mp4", project: "serah-candela-brand-film" },
  ],

  about: {
    ar: "بشتغل بين المكتب الفني والموقع، وبعمل للمشروع صورته قبل ما يتبني. نفس العين اللي بتراجع مخطط تنفيذي هي اللي بتظبط كادر الإعلان.",
    en: "I work between the technical office and the site, and I make the picture of a project before it's built. The eye that checks a shop drawing is the one that frames an ad.",
  },

  facts: [
    { title: { ar: "الشغل", en: "Work" }, text: { ar: "رسومات تنفيذية واعتماد مواد، إشراف موقع، فيت-آوت وتشطيبات، رندر وأفلام 3D، تصوير ومونتاج وموشن جرافيك.", en: "Shop drawings and material submittals, site supervision, fit-out and finishing, renders and 3D films, video production, editing and motion graphics." } },
    { title: { ar: "الشهادات", en: "Credentials" }, text: { ar: "PMP، عضوية الهيئة السعودية للمهندسين، بكالوريوس هندسة معمارية.", en: "PMP, Saudi Council of Engineers member, B.Sc. in Architecture Engineering." } },
    { title: { ar: "الأدوات", en: "Tools" }, text: { ar: "\u2066AutoCAD, 3ds Max, V-Ray, Blender, Photoshop, Premiere Pro, After Effects\u2069", en: "AutoCAD, 3ds Max, V-Ray, Blender, Photoshop, Premiere Pro, After Effects." } },
  ],

  contact: {
    title: { ar: "عندك مشروع أو فرصة شغل؟", en: "Got a project or a role?" },
    note: { ar: "ابعتلي على LinkedIn، والسيرة الذاتية بتتبعت عند الطلب.", en: "Message me on LinkedIn. My CV is available on request." },
  },

  social: {
    LinkedIn: "https://www.linkedin.com/in/abdelrahman-samy-b948a5206",
    Behance: "https://www.behance.net/abdelrahmansamy25",
  },
};
