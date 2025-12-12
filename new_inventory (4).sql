-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 11, 2025 at 05:20 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `new_inventory`
--

-- --------------------------------------------------------

--
-- Table structure for table `action_history`
--

CREATE TABLE `action_history` (
  `id` int(11) NOT NULL,
  `description` text NOT NULL,
  `type` enum('add_product','add_variant','remove_stock','remove_product','remove_variant','edit_product','edit_variant','add_stock','disable_product','disable_variant') NOT NULL,
  `date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `action_history`
--

INSERT INTO `action_history` (`id`, `description`, `type`, `date`) VALUES
(16, 'Product 2 was removed from the system.', 'remove_product', '2025-08-01 02:49:03'),
(29, 'Product 2 was removed from the system.', 'remove_product', '2025-08-12 02:49:03'),
(30, 'Product 2 was removed from the system.', 'remove_product', '2025-08-14 02:49:03'),
(31, 'Product 2 was removed from the system.', 'remove_product', '2025-08-13 02:49:03'),
(32, 'Product 2 was removed from the system.', 'remove_product', '2025-08-14 02:49:03'),
(33, 'Product 2 was removed from the system.', 'remove_product', '2025-08-14 02:49:03'),
(34, 'Product 2 was removed from the system.', 'remove_product', '2025-08-14 02:49:03'),
(35, 'Product 2 was removed from the system.', 'remove_product', '2025-08-14 02:49:03'),
(36, 'Updated Product 2 changing product name from \"Product 2\" to \"Product 1\", model from \"Mio a\" to \"Mio i\" and description from \"N/A\" to \"N/A\".', 'edit_product', '2025-08-14 07:01:16'),
(37, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-14 08:11:56'),
(38, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-17 04:54:53'),
(39, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-17 05:00:47'),
(40, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-17 05:11:35'),
(41, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-17 05:21:15'),
(42, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-17 06:52:50'),
(43, '13 units of stock were added to Product 1.', 'add_stock', '2025-08-18 22:22:09'),
(44, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-18 22:27:46'),
(45, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-18 22:27:53'),
(46, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-18 22:37:54'),
(47, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-19 00:41:17'),
(48, '20 units of stock were removed from Product 1.', 'remove_stock', '2025-08-19 00:50:17'),
(49, '20 units of stock were removed from Product 1.', 'remove_stock', '2025-08-19 00:51:08'),
(50, '20 units of stock were removed from Product 1.', 'remove_stock', '2025-08-19 00:51:15'),
(51, 'An entry for the product Air filter mushroom was removed from the system. It had a unit price of ₱65.00, a selling price of ₱150.00, and a total stock of 0 supplied by PartsHub PH.', '', '2025-08-19 00:51:53'),
(52, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-19 00:57:35'),
(53, '1 unit of stock were removed from Bearing 6303.', 'remove_stock', '2025-08-25 21:59:23'),
(54, '11 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:01:08'),
(55, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:01:26'),
(56, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:03:45'),
(57, '12 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:07:06'),
(58, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:25:18'),
(59, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:25:27'),
(60, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:25:45'),
(61, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:25:57'),
(62, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:26:08'),
(63, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:27:14'),
(64, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:29:29'),
(65, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:29:56'),
(66, '3 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:30:35'),
(67, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:33:10'),
(68, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:33:49'),
(69, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:34:16'),
(70, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:36:18'),
(71, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:36:28'),
(72, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:36:35'),
(73, '15 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-29 14:36:49'),
(74, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:36:57'),
(75, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:37:04'),
(76, '22 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:37:17'),
(77, '17 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:37:41'),
(78, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:37:50'),
(79, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-29 14:39:33'),
(80, '13 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:39:42'),
(81, '15 units of stock were added to Product 1.', 'add_stock', '2025-08-29 14:39:50'),
(82, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-30 14:31:17'),
(83, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-30 14:51:00'),
(84, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-30 14:51:25'),
(85, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-30 14:52:37'),
(86, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-30 14:52:48'),
(87, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-30 14:54:13'),
(88, '6 units of stock were added to Product 1.', 'add_stock', '2025-08-30 14:56:39'),
(89, '15 units of stock were added to Product 1.', 'add_stock', '2025-08-30 14:56:50'),
(90, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-30 14:56:59'),
(91, '1 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-30 15:45:06'),
(92, 'Updated an entry from Air filter mushroom changing supplier from \"N/A\" to \"N/A\".', 'edit_variant', '2025-08-30 15:50:43'),
(93, 'Updated an entry from Air filter mushroom changing unit price from ₱65.00 to ₱70.00 and supplier from \"N/A\" to \"AutoSupplier Inc.\".', 'edit_variant', '2025-08-30 16:21:55'),
(94, 'Updated an entry from Air filter mushroom changing unit price from ₱70.00 to ₱65.00 and supplier from \"AutoSupplier Inc.\" to \"N/A\".', 'edit_variant', '2025-08-30 16:22:26'),
(95, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:00:45'),
(96, '3 units of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:09:28'),
(97, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:20:52'),
(98, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:20:52'),
(99, '1 unit of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:21:03'),
(100, '12 units of stock were removed from Product 1.', 'remove_stock', '2025-08-30 17:57:52'),
(101, 'Air filter mushroom was disabled.', 'disable_product', '2025-08-31 02:16:43'),
(102, 'Air filter mushroom was disabled.', 'disable_product', '2025-08-31 02:21:11'),
(103, 'Air filter mushroom was disabled.', 'disable_variant', '2025-08-31 02:26:47'),
(104, 'Air filter mushroom was disabled.', 'disable_variant', '2025-08-31 02:27:56'),
(105, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:01:19'),
(106, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:01:35'),
(107, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:09:10'),
(108, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:09:17'),
(109, '12 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:09:43'),
(110, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:32:23'),
(111, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:33:52'),
(112, '1 unit of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:33:52'),
(113, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:36:12'),
(114, '12 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:36:23'),
(115, '20 units of stock were added to Bearing 6303.', 'add_stock', '2025-08-31 05:42:55'),
(116, '20 units of stock were removed from Bearing 6303.', 'remove_stock', '2025-08-31 05:44:54'),
(117, 'Updated an entry from Bearing 6303 changing selling price from ₱150.00 to ₱149.00.', 'edit_variant', '2025-08-31 05:45:22'),
(118, 'Updated an entry from Bearing 6303 changing selling price from ₱149.00 to ₱150.00.', 'edit_variant', '2025-08-31 05:45:31'),
(119, 'Product 1 was disabled.', 'disable_variant', '2025-08-31 05:46:23'),
(120, 'Air filter mushroom was disabled.', 'disable_product', '2025-08-31 05:46:59'),
(121, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-31 05:49:58'),
(122, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-31 05:50:10'),
(123, 'New variant for Air filter mushroom was added.', 'add_variant', '2025-08-31 05:58:40'),
(124, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 05:58:53'),
(125, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 05:59:23'),
(126, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 05:59:59'),
(127, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:00:08'),
(128, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-31 06:00:26'),
(129, 'Updated an entry from Product 1 changing unit price from ₱252.00 to ₱252.01 and selling price from ₱40.00 to ₱40.01.', 'edit_variant', '2025-08-31 06:01:21'),
(130, 'Air filter mushroom was disabled.', 'disable_variant', '2025-08-31 06:01:33'),
(131, 'Air filter mushroom was disabled.', 'disable_product', '2025-08-31 06:01:51'),
(132, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:07:13'),
(133, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:07:59'),
(134, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:08:16'),
(135, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:08:55'),
(136, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-31 06:09:38'),
(137, '0 unit of stock were added to Product 1.', 'add_stock', '2025-08-31 06:09:48'),
(138, '12 units of stock were added to Product 1.', 'add_stock', '2025-08-31 06:14:40'),
(139, '1 unit of stock were added to Product 1.', 'add_stock', '2025-08-31 06:14:50'),
(140, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-08-31 06:14:59'),
(141, '13 units of stock were added to Product 1.', 'add_stock', '2025-08-31 06:15:38'),
(142, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-09-07 00:59:34'),
(143, '5 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 00:59:56'),
(144, '5 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:00:11'),
(145, '11 units of stock were added to Bearing 6303.', 'add_stock', '2025-09-07 01:06:37'),
(146, '1 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:06:54'),
(147, '2 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:07:02'),
(148, '2 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:12:05'),
(149, '5 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:15:36'),
(150, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:16:18'),
(151, '0 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:16:18'),
(152, '2 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:16:31'),
(153, '3 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:17:17'),
(154, '1 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:21:57'),
(155, '2 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:26:37'),
(156, '1 unit of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:43:33'),
(157, '2 units of stock were added to Air filter mushroom.', 'add_stock', '2025-09-07 01:43:48'),
(158, '10 units of stock were added to Bearing 6303.', 'add_stock', '2025-11-14 23:50:27'),
(159, '5 units of stock were added to Bearing 6303.', 'add_stock', '2025-11-14 23:50:38');

-- --------------------------------------------------------

--
-- Table structure for table `activity_history`
--

CREATE TABLE `activity_history` (
  `id` int(11) NOT NULL,
  `record` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`record`)),
  `date` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_history`
--

INSERT INTO `activity_history` (`id`, `record`, `date`) VALUES
(1, '{\r\n  \"action\": \"add_product\",\r\n  \"product_id\": 1,\r\n  \"product_name\": \"Sample Product\",\r\n  \"qty_per_box\": 12,\r\n  \"category\": \"Sample Category\",\r\n  \"model\": \"Sample Model\",\r\n  \"brand\": \"Sample Brand\",\r\n  \"description\": \"This is a sample product description.\",\r\n  \"other_terms\": \"Sample other terms.\",\r\n  \"variant_details\": {\r\n    \"variant_id\": 1,\r\n    \"supplier_id\": 1,\r\n    \"supplier_name\": \"Sample Supplier\",\r\n    \"selling_price\": 19.99,\r\n    \"unit_price\": 10.00,\r\n    \"stock_log_id\": 1\r\n  }\r\n}', '2025-08-14 16:57:46'),
(2, '{\"action\":\"add_product\",\"product_id\":3,\"product_name\":\"Bearing 6303\",\"qty_per_box\":10,\"category\":\"Parts\",\"brand\":\"Castrol\",\"other_terms\":\"[]\",\"variant_details\":{\"variant_id\":15,\"supplier_id\":1,\"supplier_name\":\"AutoSupplier Inc.\",\"selling_price\":150,\"unit_price\":430,\"stock_log_id\":25}}', '2025-08-15 19:08:34'),
(3, '{\"action\":\"add_product\",\"product_id\":4,\"product_name\":\"Air filter mushroom\",\"category\":\"Parts\",\"brand\":\"Honda\",\"other_terms\":\"[]\",\"variant_details\":{\"variant_id\":17,\"supplier_id\":2,\"supplier_name\":\"PartsHub PH\",\"selling_price\":150,\"unit_price\":65,\"stock_log_id\":28}}', '2025-08-17 06:34:30');

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`) VALUES
(1, 'Castrol'),
(2, 'Toyota'),
(3, 'Shell'),
(4, 'Honda'),
(5, 'Mobil');

-- --------------------------------------------------------

--
-- Stand-in structure for view `current_stock`
-- (See below for the actual view)
--
CREATE TABLE `current_stock` (
`variant_id` int(11)
,`stock` decimal(34,0)
);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `qty_per_box` int(11) DEFAULT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `category` enum('Oils','Parts') NOT NULL,
  `description` text DEFAULT NULL,
  `model` varchar(255) DEFAULT NULL,
  `other_terms` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `qty_per_box`, `brand_id`, `category`, `description`, `model`, `other_terms`, `is_active`, `created_at`, `updated_at`) VALUES
(2, 'Product 1', 12, 4, 'Oils', NULL, 'Mio i', '[]', 1, '2025-08-13 09:08:08', '2025-08-14 15:01:16'),
(3, 'Bearing 6303', 10, 1, 'Parts', NULL, NULL, '[]', 1, '2025-08-15 19:08:33', '2025-08-15 19:08:33'),
(4, 'Air filter mushroom', NULL, NULL, 'Parts', NULL, NULL, '[]', 1, '2025-08-17 06:34:30', '2025-08-31 14:06:50');

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `supplier_id` int(11) DEFAULT NULL,
  `selling_price` decimal(10,2) DEFAULT NULL,
  `unit_price` decimal(10,2) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `supplier_id`, `selling_price`, `unit_price`, `is_active`, `created_at`, `updated_at`) VALUES
(14, 2, 2, 40.01, 252.01, 1, '2025-08-13 09:08:08', '2025-08-31 14:01:21'),
(15, 3, 1, 150.00, 430.00, 1, '2025-08-15 19:08:33', '2025-08-31 13:45:31'),
(16, 3, 2, 155.00, 450.00, 1, '2025-08-15 19:08:33', '2025-08-15 23:26:28'),
(17, 4, NULL, 150.00, 65.00, 1, '2025-08-17 06:34:30', '2025-08-31 13:45:59');

-- --------------------------------------------------------

--
-- Table structure for table `remove_log`
--

CREATE TABLE `remove_log` (
  `id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `removed_qty` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sales_log`
--

CREATE TABLE `sales_log` (
  `id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `selling_price` double(10,2) NOT NULL,
  `sold_qty` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_log`
--

CREATE TABLE `stock_log` (
  `id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stock_log`
--

INSERT INTO `stock_log` (`id`, `variant_id`, `quantity`, `created_at`) VALUES
(120, 16, 10, '2025-11-15 07:50:27'),
(121, 15, 5, '2025-11-15 07:50:38');

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `location`) VALUES
(1, 'AutoSupplier Inc.', 'Manila'),
(2, 'PartsHub PH', 'Cebu'),
(16, 'SS', 'Not Set');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `role` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `role`) VALUES
(1, 'admin', 'manager'),
(2, 'johndoe', 'staff'),
(3, 'janedoe', 'staff');

-- --------------------------------------------------------

--
-- Structure for view `current_stock`
--
DROP TABLE IF EXISTS `current_stock`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `current_stock`  AS SELECT `pv`.`id` AS `variant_id`, coalesce((select sum(`sl`.`quantity`) from `stock_log` `sl` where `sl`.`variant_id` = `pv`.`id`),0) - coalesce((select sum(`sll`.`sold_qty`) from `sales_log` `sll` where `sll`.`variant_id` = `pv`.`id`),0) - coalesce((select sum(`rl`.`removed_qty`) from `remove_log` `rl` where `rl`.`variant_id` = `pv`.`id`),0) AS `stock` FROM `product_variants` AS `pv` ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `action_history`
--
ALTER TABLE `action_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `activity_history`
--
ALTER TABLE `activity_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `brands`
--
ALTER TABLE `brands`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `brand_id` (`brand_id`);

--
-- Indexes for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `supplier_id` (`supplier_id`);

--
-- Indexes for table `remove_log`
--
ALTER TABLE `remove_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `variant_id` (`variant_id`);

--
-- Indexes for table `sales_log`
--
ALTER TABLE `sales_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `variant_id` (`variant_id`);

--
-- Indexes for table `stock_log`
--
ALTER TABLE `stock_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `variant_id` (`variant_id`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `action_history`
--
ALTER TABLE `action_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=160;

--
-- AUTO_INCREMENT for table `activity_history`
--
ALTER TABLE `activity_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `brands`
--
ALTER TABLE `brands`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `remove_log`
--
ALTER TABLE `remove_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `sales_log`
--
ALTER TABLE `sales_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `stock_log`
--
ALTER TABLE `stock_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=122;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`);

--
-- Constraints for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  ADD CONSTRAINT `product_variants_ibfk_2` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
