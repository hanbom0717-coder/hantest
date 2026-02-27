CREATE TABLE `notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`category` enum('공지사항','회의록','활동일지','자료실','자유게시판') NOT NULL DEFAULT '자유게시판',
	`authorId` int NOT NULL,
	`authorName` varchar(100),
	`pinned` boolean NOT NULL DEFAULT false,
	`tags` varchar(500) DEFAULT '',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notes_id` PRIMARY KEY(`id`)
);
