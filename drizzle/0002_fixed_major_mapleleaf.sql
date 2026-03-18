CREATE TABLE `login_history` (
	`id` varchar(36) NOT NULL,
	`userId` varchar(36) NOT NULL,
	`loginAt` timestamp NOT NULL DEFAULT (now()),
	`ipAddress` varchar(45),
	`userAgent` text,
	`deviceType` varchar(20),
	`deviceName` varchar(255),
	`location` varchar(255),
	`success` boolean NOT NULL DEFAULT true,
	`failureReason` varchar(255),
	CONSTRAINT `login_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `two_factor_codes` (
	`id` varchar(36) NOT NULL,
	`userId` varchar(36) NOT NULL,
	`code` varchar(6) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `two_factor_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `login_history` ADD CONSTRAINT `login_history_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `two_factor_codes` ADD CONSTRAINT `two_factor_codes_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `login_history` (`userId`);--> statement-breakpoint
CREATE INDEX `login_at_idx` ON `login_history` (`loginAt`);--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `two_factor_codes` (`userId`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `two_factor_codes` (`code`);