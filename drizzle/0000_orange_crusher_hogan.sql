CREATE TABLE `ai_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`visitor` text NOT NULL,
	`network` text NOT NULL,
	`kind` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ai_kind_time` ON `ai_requests` (`kind`,`created`);--> statement-breakpoint
CREATE INDEX `ai_visitor_time` ON `ai_requests` (`visitor`,`kind`,`created`);--> statement-breakpoint
CREATE INDEX `ai_network_time` ON `ai_requests` (`network`,`created`);