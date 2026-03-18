CREATE TABLE `user_requests` (
	`id` varchar(36) NOT NULL,
	`companyId` varchar(36) NOT NULL,
	`requestedBy` varchar(36) NOT NULL,
	`email` varchar(320) NOT NULL,
	`name` varchar(255) NOT NULL,
	`role` enum('admin','member','viewer') NOT NULL DEFAULT 'member',
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`reviewedBy` varchar(36),
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `user_requests` ADD CONSTRAINT `user_requests_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_requests` ADD CONSTRAINT `user_requests_requestedBy_users_id_fk` FOREIGN KEY (`requestedBy`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_requests` ADD CONSTRAINT `user_requests_reviewedBy_users_id_fk` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `company_idx` ON `user_requests` (`companyId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `user_requests` (`status`);