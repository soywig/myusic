ALTER TABLE `track` ADD `art_url` text;--> statement-breakpoint
ALTER TABLE `track_artist` ADD `position` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `track_artist`
SET `position` = (
	SELECT COUNT(*) - 1
	FROM `track_artist` AS preceding
	WHERE preceding.`track_id` = `track_artist`.`track_id`
		AND preceding.rowid <= `track_artist`.rowid
);