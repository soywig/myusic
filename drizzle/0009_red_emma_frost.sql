CREATE TABLE `global_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`default_page` text DEFAULT 'user' NOT NULL,
	`default_user_page` text,
	`sign_ups_enabled` integer DEFAULT true NOT NULL,
	`byok_spotify_enabled` integer DEFAULT false NOT NULL,
	`image_cache_enabled` integer DEFAULT true NOT NULL,
	`user_pfps_enabled` integer DEFAULT true NOT NULL
);
