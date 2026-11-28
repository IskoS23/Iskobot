CREATE TABLE `badges` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_jid` text NOT NULL,
	`badge_key` text NOT NULL,
	`awarded_at` integer
);
--> statement-breakpoint
CREATE TABLE `groups` (
	`jid` text PRIMARY KEY NOT NULL,
	`name` text,
	`anti_link` integer DEFAULT false NOT NULL,
	`welcome_enabled` integer DEFAULT true NOT NULL,
	`goodbye_enabled` integer DEFAULT true NOT NULL,
	`welcome_message` text,
	`goodbye_message` text
);
--> statement-breakpoint
CREATE TABLE `users` (
	`jid` text PRIMARY KEY NOT NULL,
	`name` text,
	`xp` integer DEFAULT 0 NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`balance` integer DEFAULT 0 NOT NULL,
	`last_daily_at` integer,
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `warnings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_jid` text NOT NULL,
	`group_jid` text NOT NULL,
	`reason` text,
	`created_at` integer
);
