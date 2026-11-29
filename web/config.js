// Настройки подключения. Пустые значения = демо-режим (всё работает локально, без сервера).
// anon-ключ Supabase публичный по замыслу: данные защищены правилами RLS в schema.sql.
// Секреты (токен бота, service_role) сюда НЕ вписывать — они хранятся только в Supabase.
window.VOLNA_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  botUsername: "",          // имя бота без @, например volna_login_bot
  coinsSeller: "nuxoku",    // у кого покупать монеты в Telegram
  premiumPrice: 300,        // монет за 30 дней
};
