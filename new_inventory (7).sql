-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 12, 2025 at 07:31 PM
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
  `date` datetime NOT NULL DEFAULT current_timestamp(),
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `activity_history`
--

INSERT INTO `activity_history` (`id`, `record`, `date`, `user_id`) VALUES
(1, '{\n  \"action\": \"add_product\",\n  \"product_id\": 1,\n  \"product_name\": \"Sample Product\",\n  \"qty_per_box\": 12,\n  \"category\": \"Sample Category\",\n  \"model\": \"Sample Model\",\n  \"brand\": \"Sample Brand\",\n  \"description\": \"This is a sample product description.\",\n  \"other_terms\": \"Sample other terms.\",\n  \"variant_details\": {\n    \"variant_id\": 1,\n    \"supplier_id\": 1,\n    \"supplier_name\": \"Sample Supplier\",\n    \"selling_price\": 19.99,\n    \"unit_price\": 10.00,\n    \"stock_log_id\": 1\n  }\n}', '2025-08-14 16:57:46', 1),
(2, '{\"action\":\"add_product\",\"product_id\":3,\"product_name\":\"Bearing 6303\",\"qty_per_box\":10,\"category\":\"Parts\",\"brand\":\"Castrol\",\"other_terms\":\"[]\",\"variant_details\":{\"variant_id\":15,\"supplier_id\":1,\"supplier_name\":\"AutoSupplier Inc.\",\"selling_price\":150,\"unit_price\":430,\"stock_log_id\":25}}', '2025-08-15 19:08:34', 1),
(3, '{\"action\":\"add_product\",\"product_id\":4,\"product_name\":\"Air filter mushroom\",\"category\":\"Parts\",\"brand\":\"Honda\",\"other_terms\":\"[]\",\"variant_details\":{\"variant_id\":17,\"supplier_id\":2,\"supplier_name\":\"PartsHub PH\",\"selling_price\":150,\"unit_price\":65,\"stock_log_id\":28}}', '2025-08-17 06:34:30', 1),
(4, '{\"action\":\"add_stock\",\"product_id\":2,\"product_name\":\"Product 1\",\"variant_id\":\"14\",\"quantity_added\":6,\"supplier\":\"PartsHub PH\",\"unit_price\":\"252.01\",\"selling_price\":\"40.01\"}', '2025-12-12 02:35:45', 1),
(5, '{\"action\":\"edit_variant\",\"variant_id\":\"14\",\"product_name\":\"Product 1\",\"old_values\":{\"unit_price\":252.01,\"selling_price\":40.01,\"supplier\":\"PartsHub PH\"},\"new_values\":{\"unit_price\":252,\"selling_price\":40,\"supplier\":\"PartsHub PH\"},\"changes_summary\":\"unit price from ₱252.01 to ₱252.00 and selling price from ₱40.01 to ₱40.00\"}', '2025-12-12 11:06:11', 1),
(6, '{\"action\":\"add_product\",\"product_id\":5,\"product_name\":\"Product 1\",\"qty_per_box\":12,\"category\":\"Oils\",\"model\":\"Mio i\",\"brand\":\"Honda\",\"other_terms\":\"[]\",\"variant_details\":{\"variant_id\":51,\"supplier_id\":null,\"supplier_name\":\"\",\"selling_price\":20,\"unit_price\":10,\"stock_log_id\":123}}', '2025-12-12 11:58:13', 3),
(7, '{\"action\":\"remove_stock\",\"variant_id\":\"51\",\"product_name\":\"Product 1\",\"quantity_removed\":3}', '2025-12-12 11:59:14', NULL),
(8, '{\"action\":\"record_sale\",\"variant_id\":15,\"product_name\":\"Bearing 6303\",\"quantity_sold\":2,\"selling_price\":\"150.00\",\"total_amount\":300}', '2025-12-12 12:01:53', 1),
(9, '{\"action\":\"record_sale\",\"variant_id\":14,\"product_name\":\"Product 1\",\"quantity_sold\":1,\"selling_price\":\"40.00\",\"total_amount\":40}', '2025-12-12 12:02:50', 1),
(10, '{\"action\":\"add_stock\",\"product_id\":2,\"product_name\":\"Product 1\",\"variant_id\":\"14\",\"quantity_added\":1,\"supplier\":\"PartsHub PH\",\"unit_price\":\"252.00\",\"selling_price\":\"40.00\"}', '2025-12-12 12:25:50', 1),
(11, '{\"action\":\"remove_stock\",\"variant_id\":\"14\",\"product_name\":\"Product 1\",\"quantity_removed\":1}', '2025-12-12 13:41:00', NULL),
(12, '{\"action\":\"record_sale\",\"variant_id\":15,\"product_name\":\"Bearing 6303\",\"quantity_sold\":1,\"selling_price\":\"150.00\",\"total_amount\":150}', '2025-12-12 14:04:14', 1),
(13, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":6,\"price\":\"155.00\",\"subtotal\":930},{\"product\":\"Product 1\",\"qty\":2,\"price\":\"40.00\",\"subtotal\":80}],\"total_amount\":1010,\"item_count\":8}', '2025-12-12 14:21:35', 1),
(14, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Product 1\",\"qty\":1,\"price\":\"40.00\",\"subtotal\":40}],\"total_amount\":40,\"item_count\":1}', '2025-12-12 14:33:22', 1),
(15, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"155.00\",\"subtotal\":155},{\"product\":\"Product 1\",\"qty\":1,\"price\":\"40.00\",\"subtotal\":40}],\"total_amount\":195,\"item_count\":2}', '2025-12-12 14:33:32', 1),
(16, '{\"action\":\"add_stock\",\"product_id\":3,\"product_name\":\"Bearing 6303\",\"variant_id\":\"15\",\"quantity_added\":10,\"supplier\":\"AutoSupplier Inc.\",\"unit_price\":\"430.00\",\"selling_price\":\"150.00\"}', '2025-12-12 14:39:28', 1),
(17, '{\"action\":\"remove_stock\",\"variant_id\":\"15\",\"product_name\":\"Bearing 6303\",\"quantity_removed\":1}', '2025-12-12 14:40:16', NULL),
(18, '{\"action\":\"remove_stock\",\"variant_id\":\"15\",\"product_name\":\"Bearing 6303\",\"quantity_removed\":1}', '2025-12-12 14:40:17', NULL),
(19, '{\"action\":\"remove_stock\",\"variant_id\":\"15\",\"product_name\":\"Bearing 6303\",\"quantity_removed\":1}', '2025-12-12 14:46:01', 1),
(20, '{\"action\":\"remove_stock\",\"variant_id\":\"15\",\"product_name\":\"Bearing 6303\",\"quantity_removed\":1}', '2025-12-12 14:53:44', 1),
(21, '{\"action\":\"remove_stock\",\"variant_id\":\"15\",\"product_name\":\"Bearing 6303\",\"quantity_removed\":1}', '2025-12-12 14:56:03', 1),
(22, '{\"action\":\"remove_stock\",\"variant_id\":\"14\",\"product_name\":\"Product 1\",\"quantity_removed\":\"1\"}', '2025-12-12 15:12:42', 1),
(23, '{\"action\":\"remove_stock\",\"variant_id\":\"14\",\"product_name\":\"Product 1\",\"quantity_removed\":\"1\"}', '2025-12-12 15:15:38', 1),
(24, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150}],\"total_amount\":150,\"item_count\":1}', '2025-12-13 00:05:16', 1),
(25, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150}],\"total_amount\":150,\"item_count\":1}', '2025-12-13 00:07:44', 1),
(26, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150}],\"total_amount\":150,\"item_count\":1}', '2025-12-13 00:16:14', 1),
(27, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150}],\"total_amount\":150,\"item_count\":1}', '2025-12-13 00:23:22', 1),
(28, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150}],\"total_amount\":150,\"item_count\":1}', '2025-12-13 00:38:32', 1),
(29, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":2,\"price\":\"150.00\",\"subtotal\":300}],\"total_amount\":300,\"item_count\":2}', '2025-12-13 01:12:26', 1),
(30, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":2,\"price\":\"150.00\",\"subtotal\":300},{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"155.00\",\"subtotal\":155}],\"total_amount\":455,\"item_count\":3}', '2025-12-13 01:22:26', 1),
(31, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"150.00\",\"subtotal\":150},{\"product\":\"Bearing 6303\",\"qty\":1,\"price\":\"155.00\",\"subtotal\":155}],\"total_amount\":305,\"item_count\":2}', '2025-12-13 01:46:39', 1),
(32, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Product 1\",\"qty\":1,\"price\":\"40.00\",\"subtotal\":40}],\"total_amount\":40,\"item_count\":1}', '2025-12-13 01:49:01', 1),
(33, '{\"action\":\"checkout\",\"items\":[{\"product\":\"Product 1\",\"qty\":1,\"price\":\"40.00\",\"subtotal\":40}],\"total_amount\":40,\"item_count\":1}', '2025-12-13 02:20:50', 1);

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`, `user_id`) VALUES
(1, 'Castrol', 1),
(2, 'Toyota', 1),
(3, 'Shell', 1),
(4, 'Honda', 1),
(5, 'Mobil', 1),
(6, 'Honda', 3);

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
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `type` varchar(50) DEFAULT NULL,
  `actor_name` varchar(100) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp(),
  `activity_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `actor_name`, `is_read`, `created_at`, `activity_id`) VALUES
(11, 1, 'sale', 'staff1', 1, '2025-12-13 01:46:39', 31),
(12, 1, 'sale', 'staff1', 1, '2025-12-13 01:49:02', 32),
(13, 1, 'sale', 'staff1', 0, '2025-12-13 02:20:50', 33);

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
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `qty_per_box`, `brand_id`, `category`, `description`, `model`, `other_terms`, `is_active`, `created_at`, `updated_at`, `user_id`) VALUES
(2, 'Product 1', 12, 4, 'Oils', NULL, 'Mio i', '[]', 1, '2025-08-13 09:08:08', '2025-12-12 11:49:56', 1),
(3, 'Bearing 6303', 10, 1, 'Parts', NULL, NULL, '[]', 1, '2025-08-15 19:08:33', '2025-12-12 11:49:56', 1),
(4, 'Air filter mushroom', NULL, NULL, 'Parts', NULL, NULL, '[]', 1, '2025-08-17 06:34:30', '2025-12-12 11:49:56', 1),
(5, 'Product 1', 12, 6, 'Oils', NULL, 'Mio i', '[]', 1, '2025-12-12 11:58:13', '2025-12-12 11:58:13', 3);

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
(14, 2, 2, 40.00, 252.00, 1, '2025-08-13 09:08:08', '2025-12-12 11:06:11'),
(15, 3, 1, 150.00, 430.00, 1, '2025-08-15 19:08:33', '2025-08-31 13:45:31'),
(16, 3, 2, 155.00, 450.00, 1, '2025-08-15 19:08:33', '2025-08-15 23:26:28'),
(17, 4, NULL, 150.00, 65.00, 1, '2025-08-17 06:34:30', '2025-08-31 13:45:59'),
(51, 5, NULL, 20.00, 10.00, 1, '2025-12-12 11:58:13', '2025-12-12 11:58:13');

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
  `created_at` datetime DEFAULT current_timestamp(),
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sales_log`
--

INSERT INTO `sales_log` (`id`, `variant_id`, `selling_price`, `sold_qty`, `created_at`, `user_id`) VALUES
(6, 15, 150.00, 2, '2025-12-12 01:03:55', 1),
(7, 16, 155.00, 1, '2025-12-12 01:10:27', 1),
(8, 15, 150.00, 2, '2025-12-12 12:01:53', 1),
(9, 14, 40.00, 1, '2025-12-12 12:02:50', 1),
(10, 15, 150.00, 1, '2025-12-12 14:04:14', 1),
(11, 16, 155.00, 6, '2025-12-12 14:21:35', 1),
(12, 14, 40.00, 2, '2025-12-12 14:21:35', 1),
(13, 14, 40.00, 1, '2025-12-12 14:33:22', 1),
(14, 16, 155.00, 1, '2025-12-12 14:33:32', 1),
(15, 14, 40.00, 1, '2025-12-12 14:33:32', 1),
(16, 15, 150.00, 1, '2025-12-13 00:05:16', 1),
(17, 15, 150.00, 1, '2025-12-13 00:07:44', 1),
(18, 15, 150.00, 1, '2025-12-13 00:16:14', 1),
(19, 15, 150.00, 1, '2025-12-13 00:23:22', 1),
(20, 15, 150.00, 1, '2025-12-13 00:38:32', 1),
(21, 15, 150.00, 2, '2025-12-13 01:12:26', 1),
(22, 15, 150.00, 2, '2025-12-13 01:22:26', 1),
(23, 16, 155.00, 1, '2025-12-13 01:22:26', 1),
(24, 15, 150.00, 1, '2025-12-13 01:46:39', 1),
(25, 16, 155.00, 1, '2025-12-13 01:46:39', 1),
(26, 14, 40.00, 1, '2025-12-13 01:49:01', 1),
(27, 14, 40.00, 1, '2025-12-13 02:20:50', 1);

-- --------------------------------------------------------

--
-- Table structure for table `stock_log`
--

CREATE TABLE `stock_log` (
  `id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `stock_log`
--

INSERT INTO `stock_log` (`id`, `variant_id`, `quantity`, `created_at`, `user_id`) VALUES
(120, 16, 10, '2025-11-15 07:50:27', 1),
(121, 15, 5, '2025-11-15 07:50:38', 1),
(122, 14, 6, '2025-12-12 02:35:45', 1),
(123, 51, 12, '2025-12-12 11:58:13', 3),
(124, 14, 1, '2025-12-12 12:25:50', 1),
(125, 15, 10, '2025-12-12 14:39:28', 1);

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `location`, `user_id`) VALUES
(1, 'AutoSupplier Inc.', 'Manila', 1),
(2, 'PartsHub PH', 'Cebu', 1),
(16, 'SS', 'Not Set', 1);

-- --------------------------------------------------------

--
-- Table structure for table `telegram_queue`
--

CREATE TABLE `telegram_queue` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `chat_id` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `actor_name` varchar(100) DEFAULT NULL,
  `status` enum('pending','sent','failed') DEFAULT 'pending',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `role` enum('manager','staff') DEFAULT 'manager',
  `password` varchar(255) NOT NULL DEFAULT '',
  `email` varchar(255) DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `parent_id` int(11) DEFAULT NULL COMMENT 'Manager ID for staff',
  `is_active` tinyint(1) DEFAULT 1 COMMENT '1=active, 0=deactivated',
  `telegram_chat_id` varchar(255) DEFAULT NULL,
  `telegram_enabled` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `role`, `password`, `email`, `profile_image`, `reset_token`, `reset_token_expires`, `created_at`, `parent_id`, `is_active`, `telegram_chat_id`, `telegram_enabled`) VALUES
(1, 'admin', 'manager', '$2b$10$vVUmqmgWL4sKHobI9p7wnOcuUK3k5k3osnJ4u7O6qhIpwMznNLrI6', 'markclarencemarfil@gmail.com', '/avatars/1-1765508908301.jpg', NULL, NULL, '2025-12-12 10:49:28', NULL, 1, '1781633693', 1),
(2, 'staff1', 'staff', '$2b$10$.OxkB2EiW8GmkN2Rx5Dzder6VhQw6aJj.JskvRu2Sj8N.9LXzp1LS', 'qweghateri@gmail.com', NULL, NULL, NULL, '2025-12-12 11:33:50', 1, 1, NULL, 0),
(3, 'manager2', 'manager', '$2b$10$49E78mAwYbXWJLg68ig70Ou.X2FPJIavA8Bc9ofB1ST5.9qFVC0ye', 'marfil.markclarence.calisin@gmail.com', NULL, NULL, NULL, '2025-12-12 11:35:08', NULL, 1, NULL, 0);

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
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_activity` (`activity_id`);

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
-- Indexes for table `telegram_queue`
--
ALTER TABLE `telegram_queue`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_user` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD KEY `parent_id` (`parent_id`);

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `brands`
--
ALTER TABLE `brands`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT for table `remove_log`
--
ALTER TABLE `remove_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `sales_log`
--
ALTER TABLE `sales_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `stock_log`
--
ALTER TABLE `stock_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=126;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `telegram_queue`
--
ALTER TABLE `telegram_queue`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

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
