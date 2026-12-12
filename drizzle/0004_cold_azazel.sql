CREATE TABLE `album` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`artist_id` integer NOT NULL,
	`title` text NOT NULL,
	`release_mbid` text,
	`release_group_mbid` text,
	`art_url` text,
	FOREIGN KEY (`artist_id`) REFERENCES `artist`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `album_key_unique` ON `album` (`key`);--> statement-breakpoint
CREATE TABLE `artist` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`name` text NOT NULL,
	`mbid` text,
	`pfp_url` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `artist_key_unique` ON `artist` (`key`);--> statement-breakpoint
CREATE TABLE `track` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`title` text NOT NULL,
	`artist_credit` text NOT NULL,
	`album_id` integer,
	`duration_ms` integer,
	`isrc` text,
	`recording_mbid` text,
	`checked_at` integer,
	FOREIGN KEY (`album_id`) REFERENCES `album`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `track_key_unique` ON `track` (`key`);--> statement-breakpoint
CREATE TABLE `track_artist` (
	`track_id` integer NOT NULL,
	`artist_id` integer NOT NULL,
	PRIMARY KEY(`track_id`, `artist_id`),
	FOREIGN KEY (`track_id`) REFERENCES `track`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`artist_id`) REFERENCES `artist`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `listen` ADD `track_id` integer REFERENCES track(id);