// Every user-facing string in the app lives here. Components import `t` and
// reference a path into it rather than writing Turkish text directly in
// JSX - if English (or another language) is ever needed, only this file
// changes.
//
// Database values stay in English everywhere (lesson_type, skill_level,
// group_category, status) - only the `enums` section below maps those
// values to their Turkish display text.
export const t = {
  common: {
    cancel: "İptal",
    save: "Kaydet",
    saving: "Kaydediliyor…",
    today: "Bugün",
    add: "Ekle",
    adding: "Ekleniyor…",
    change: "Değiştir",
    genericError: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
  },

  brand: {
    name: "MYGA",
    description: "Windsurf okulu ders programı",
  },

  nav: {
    admin: "Yönetim",
    signOut: "Çıkış yap",
  },

  auth: {
    signIn: "Giriş yap",
    signingIn: "Giriş yapılıyor…",
    subtitle: "Programınızı görüntülemek için e-posta ve şifrenizi girin.",
    email: "E-posta",
    password: "Şifre",
    sessionPrompt: "Devam etmek için giriş yapın",
    errors: {
      missingCredentials: "E-posta ve şifrenizi girin.",
      wrongCredentials: "E-posta veya şifre hatalı. Lütfen tekrar deneyin.",
      network: "Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.",
      inactive: "Hesabınız devre dışı bırakılmış. Okul yöneticinizle iletişime geçin.",
      generic: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
    },
  },

  datePicker: {
    choosePlaceholder: "Tarih seçin",
    go: "Git",
  },

  schedule: {
    viewNavAriaLabel: "Program görünümü",
    day: "Gün",
    week: "Hafta",
    month: "Ay",
    previousAria: "Önceki",
    nextAria: "Sonraki",
    noLessonsDay: "Bu gün için planlanmış ders yok.",
    noLessons: "Ders yok",
    // Monday-first, matching the app's week layout.
    weekdayShort: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"] as string[],
  },

  lessonCard: {
    clash: "Çakışma",
    noStudents: "Öğrenci belirtilmemiş",
  },

  admin: {
    allTeachers: "Tüm öğretmenler",
    oneTeacher: "Tek öğretmen",
    modeNavAriaLabel: "Yönetim modu",
    addLesson: "Ders ekle",
    previousDayAria: "Önceki gün",
    nextDayAria: "Sonraki gün",
    hideEmptyTeachers: "Dersi olmayan öğretmenleri gizle",
    noActiveTeachers: "Aktif öğretmen yok.",
    noTeachersWithLessons: "Bu gün hiçbir öğretmenin dersi yok.",
    changeTeacher: "Öğretmeni değiştir",
    searchTeachers: "Öğretmen ara…",
    noTeachersMatch: (query: string) => `"${query}" ile eşleşen öğretmen bulunamadı.`,
  },

  lessonForm: {
    title: "Ders ekle",
    teacher: "Öğretmen",
    date: "Tarih",
    startTime: "Başlangıç saati",
    duration: "Süre",
    endTime: "Bitiş saati",
    endsAt: "Bitiş",
    durationOptions: [
      { value: "60", label: "1 saat" },
      { value: "90", label: "1,5 saat" },
      { value: "120", label: "2 saat" },
      { value: "180", label: "3 saat" },
      { value: "custom", label: "Diğer" },
    ],
    lessonType: "Ders türü",
    groupCategory: "Grup kategorisi",
    chooseGroupCategory: "Grup kategorisi seçin",
    skillLevel: "Seviye",
    students: "Öğrenciler",
    notes: "Notlar",
    saveAnyway: "Yine de kaydet",
    clashConfirmHint: "Bu kasıtlıysa yine de kaydedebilirsiniz.",
    savingForDate: (date: string) => `${date} için kaydediliyor. `,
    searchTeachers: "Öğretmen ara…",
    noTeachersMatch: "Eşleşen öğretmen yok.",
    searchStudents: "Öğrenci ara…",
    noStudentsMatch: "Eşleşen öğrenci yok.",
    newStudentName: "Yeni öğrenci adı",
    removeStudent: (name: string) => `${name} kaldır`,
  },

  lessonActions: {
    chooseTeacher: "Bir öğretmen seçin.",
    chooseDate: "Bir tarih seçin.",
    enterTimes: "Başlangıç ve bitiş saati girin.",
    chooseLessonType: "Bir ders türü seçin.",
    pickStudent: "En az bir öğrenci seçin.",
    chooseSkillLevel: "Bir seviye seçin.",
    chooseGroupCategory: "Bir grup kategorisi seçin.",
    endAfterStart: "Bitiş saati başlangıç saatinden sonra olmalı.",
    chooseActiveTeacher: "Aktif bir öğretmen seçin.",
    clashSingle: (date: string) =>
      `Bu, öğretmenin ${date} tarihinde zaten sahip olduğu başka bir dersle çakışıyor.`,
    clashMultiple: (count: number, date: string) =>
      `Bu, öğretmenin ${date} tarihinde zaten sahip olduğu ${count} başka dersle çakışıyor.`,
    saveFailed: "Ders kaydedilemedi. Tekrar deneyin.",
    linkFailed: "Ders kaydedildi, ancak öğrenciler eklenemedi. Dersi açıp tekrar deneyin.",
    generic: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
    enterName: "Bir ad girin.",
    addStudentFailed: "Öğrenci eklenemedi. Tekrar deneyin.",
  },

  // Database values stay in English (lesson_type, skill_level,
  // group_category, status) - these map each stored value to its Turkish
  // display text. Riders / Süper Sörfçüler are proper names, not
  // translated further.
  enums: {
    lessonType: {
      private: "Özel",
      group: "Grup",
    } as Record<string, string>,
    skillLevel: {
      beginner: "Başlangıç",
      intermediate: "Orta",
      advanced: "İleri",
    } as Record<string, string>,
    groupCategory: {
      riders: "Riders",
      super_sorfculer: "Süper Sörfçüler",
    } as Record<string, string>,
    status: {
      scheduled: "Planlandı",
      cancelled: "İptal edildi",
      completed: "Tamamlandı",
    } as Record<string, string>,
  },
};
