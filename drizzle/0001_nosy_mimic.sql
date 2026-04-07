CREATE TABLE `trips` (
	`id` varchar(36) NOT NULL,
	`trabajadorId` varchar(36) NOT NULL,
	`vehiculoId` varchar(36) NOT NULL,
	`fecha` timestamp NOT NULL,
	`kmInicial` decimal(10,2) NOT NULL,
	`kmFinal` decimal(10,2) NOT NULL,
	`origen` varchar(255) NOT NULL,
	`destino` varchar(255) NOT NULL,
	`notas` text,
	`estado` enum('pendiente','validado','rechazado') NOT NULL DEFAULT 'pendiente',
	`fechaRegistro` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trips_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` varchar(36) NOT NULL,
	`marca` varchar(100) NOT NULL,
	`modelo` varchar(100) NOT NULL,
	`matricula` varchar(20) NOT NULL,
	`kmIniciales` decimal(10,2) NOT NULL,
	`trabajadorId` varchar(36) NOT NULL,
	`fechaAsignacion` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`),
	CONSTRAINT `vehicles_matricula_unique` UNIQUE(`matricula`)
);
--> statement-breakpoint
CREATE TABLE `workers` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`nombre` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`telefono` varchar(20) NOT NULL,
	`vehiculoId` varchar(36),
	`fechaRegistro` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workers_id` PRIMARY KEY(`id`)
);
