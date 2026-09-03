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
    edit: "Düzenle",
    delete: "Sil",
    deleting: "Siliniyor…",
    back: "Geri dön",
    genericError: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
  },

  brand: {
    name: "MYGA",
    description: "Windsurf okulu ders programı",
  },

  nav: {
    admin: "Yönetim",
    schedule: "Program",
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
    addedByTeacher: "Öğretmen ekledi",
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
    manageTeachers: "Öğretmenler",
  },

  teachers: {
    title: "Öğretmenler",
    addTeacher: "Öğretmen ekle",
    search: "İsme göre ara…",
    noMatch: (query: string) => `"${query}" ile eşleşen kimse bulunamadı.`,
    noProfiles: "Henüz kimse yok.",
    inactive: "Pasif",
    deactivate: "Devre dışı bırak",
    activate: "Etkinleştir",
  },

  teacherForm: {
    title: "Öğretmen ekle",
    editTitle: "Öğretmeni düzenle",
    fullName: "Ad soyad",
    email: "E-posta",
    tempPassword: "Geçici şifre",
    tempPasswordHint: "Bu şifreyi öğretmenle paylaşın.",
    phone: "Telefon",
    role: "Rol",
  },

  teacherActions: {
    enterName: "Ad soyad girin.",
    enterValidEmail: "Geçerli bir e-posta adresi girin.",
    passwordTooShort: "Şifre en az 6 karakter olmalı.",
    chooseRole: "Bir rol seçin.",
    emailTaken: "Bu e-posta adresi zaten kullanılıyor.",
    createFailed: "Öğretmen oluşturulamadı. Tekrar deneyin.",
    saveFailed: "Değişiklikler kaydedilemedi. Tekrar deneyin.",
    toggleFailed: "Durum değiştirilemedi. Tekrar deneyin.",
    lastAdminError:
      "Son aktif yöneticiyi devre dışı bırakamaz veya rolünü değiştiremezsiniz.",
    notFound: "Kullanıcı bulunamadı.",
    generic: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
  },

  lessonForm: {
    title: "Ders ekle",
    editTitle: "Dersi düzenle",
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
    status: "Durum",
    studentName: "Öğrenci adı",
    studentPhone: "Telefon numarası",
    notes: "Notlar",
    saveAnyway: "Yine de kaydet",
    clashConfirmHint: "Bu kasıtlıysa yine de kaydedebilirsiniz.",
    savingForDate: (date: string) => `${date} için kaydediliyor. `,
    searchTeachers: "Öğretmen ara…",
    noTeachersMatch: "Eşleşen öğretmen yok.",
  },

  lessonActions: {
    chooseTeacher: "Bir öğretmen seçin.",
    chooseDate: "Bir tarih seçin.",
    enterTimes: "Başlangıç ve bitiş saati girin.",
    chooseLessonType: "Bir ders türü seçin.",
    chooseSkillLevel: "Bir seviye seçin.",
    chooseGroupCategory: "Bir grup kategorisi seçin.",
    chooseStatus: "Bir durum seçin.",
    endAfterStart: "Bitiş saati başlangıç saatinden sonra olmalı.",
    chooseActiveTeacher: "Aktif bir öğretmen seçin.",
    clashSingle: (date: string) =>
      `Bu, öğretmenin ${date} tarihinde zaten sahip olduğu başka bir dersle çakışıyor.`,
    clashMultiple: (count: number, date: string) =>
      `Bu, öğretmenin ${date} tarihinde zaten sahip olduğu ${count} başka dersle çakışıyor.`,
    saveFailed: "Ders kaydedilemedi. Tekrar deneyin.",
    generic: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
    deleteTitle: "Ders silinsin mi?",
    deleteDescription: "Bu işlem geri alınamaz. Ders kalıcı olarak silinecek.",
    deleteFailed: "Ders silinemedi. Tekrar deneyin.",
    notFound: "Ders bulunamadı.",
  },

  // Database values stay in English (lesson_type, skill_level,
  // group_category, status, role) - these map each stored value to its
  // Turkish display text. Riders / Süper Sörfçüler are proper names, not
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
    role: {
      teacher: "Öğretmen",
      admin: "Yönetici",
    } as Record<string, string>,
  },
};
