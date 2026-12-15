-- ============================================================
-- 海恩学堂 HiEn · Cloudflare D1 (SQLite) 初始化建表脚本
-- 同时服务：Web 官网 + 后续微信小程序（课程/师资/资讯/预约/学员档案）
-- ============================================================

-- 1. 课程表
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,                 -- language | art | science | music
  cat_zh TEXT NOT NULL,
  cat_ja TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_ja TEXT NOT NULL,
  desc_zh TEXT NOT NULL,
  desc_ja TEXT NOT NULL,
  age_range_zh TEXT NOT NULL,
  age_range_ja TEXT NOT NULL,
  sessions_zh TEXT NOT NULL,
  sessions_ja TEXT NOT NULL,
  price_yuan INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',  -- active | archived
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. 师资表
CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_zh TEXT NOT NULL,
  name_ja TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_ja TEXT NOT NULL,
  bio_zh TEXT NOT NULL,
  bio_ja TEXT NOT NULL,
  tags_zh_json TEXT NOT NULL DEFAULT '[]',
  tags_ja_json TEXT NOT NULL DEFAULT '[]',
  avatar_url TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. 育儿资讯与活动表
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,                 -- parenting | event
  cat_zh TEXT NOT NULL,
  cat_ja TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_ja TEXT NOT NULL,
  excerpt_zh TEXT NOT NULL,
  excerpt_ja TEXT NOT NULL,
  content_zh_json TEXT NOT NULL DEFAULT '[]',
  content_ja_json TEXT NOT NULL DEFAULT '[]',
  cover_image TEXT NOT NULL,
  published_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. 微信小程序用户表（家长/学员档案基础）
CREATE TABLE IF NOT EXISTS mp_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  openid TEXT NOT NULL UNIQUE,
  unionid TEXT,
  nickname TEXT,
  avatar_url TEXT,
  phone TEXT,
  child_name TEXT,
  child_age REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. 体验课预约表（兼容 Web 官网与小程序提交）
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,                        -- 小程序登录后关联 mp_users.id，官网可为空
  parent_name TEXT NOT NULL,
  child_name TEXT NOT NULL,
  child_age REAL,
  phone TEXT NOT NULL,
  course_slug TEXT,
  preferred_date TEXT,
  note TEXT,
  source TEXT NOT NULL DEFAULT 'web',     -- web | miniprogram
  status TEXT NOT NULL DEFAULT 'pending', -- pending | confirmed | completed | cancelled
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES mp_users(id) ON DELETE SET NULL
);

-- 6. 学员报课与课时记录表（面向后续小程序“我的课程/剩余课时”）
CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  course_slug TEXT NOT NULL,
  total_sessions INTEGER NOT NULL DEFAULT 12,
  remaining_sessions INTEGER NOT NULL DEFAULT 12,
  status TEXT NOT NULL DEFAULT 'active',  -- active | finished | paused
  enrolled_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES mp_users(id) ON DELETE CASCADE
);

-- 常用查询索引
CREATE INDEX IF NOT EXISTS idx_courses_cat_sort ON courses(status, category, sort_order);
CREATE INDEX IF NOT EXISTS idx_articles_pub ON articles(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(phone);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
