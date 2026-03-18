CREATE TABLE `active_sessions` (
	`id` varchar(255) NOT NULL,
	`userId` varchar(255) NOT NULL,
	`deviceType` varchar(100),
	`deviceName` varchar(255),
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp DEFAULT (now()),
	`lastActivity` timestamp DEFAULT (now()),
	CONSTRAINT `active_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `push_tokens` (
	`id` varchar(255) NOT NULL,
	`userId` varchar(255) NOT NULL,
	`token` varchar(512) NOT NULL,
	`deviceType` varchar(50),
	`createdAt` timestamp DEFAULT (now()),
	CONSTRAINT `push_tokens_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `active_sessions` ADD CONSTRAINT `active_sessions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `push_tokens` ADD CONSTRAINT `push_tokens_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;