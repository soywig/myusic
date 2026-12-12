DROP TABLE `metadata_lookup`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_listen` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`track_id` integer NOT NULL,
	`listened_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`track_id`) REFERENCES `track`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_listen`("id", "user_id", "track_id", "listened_at", "created_at") SELECT "id", "user_id", "track_id", "listened_at", "created_at" FROM `listen`;--> statement-breakpoint
DROP TABLE `listen`;--> statement-breakpoint
ALTER TABLE `__new_listen` RENAME TO `listen`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `listen_dedupe` ON `listen` (`user_id`,`listened_at`,`track_id`);