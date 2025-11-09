-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 27, 2025 at 04:48 PM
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
-- Database: `gourmet_db3`
--

-- --------------------------------------------------------

--
-- Table structure for table `delivery_orders`
--

CREATE TABLE `delivery_orders` (
  `id` int(11) NOT NULL,
  `order_uuid` varchar(36) NOT NULL,
  `fullName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `order_items` longtext DEFAULT NULL,
  `subtotal` decimal(10,2) DEFAULT NULL,
  `tax` decimal(10,2) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `status` enum('Pending','Cooking','Picked Up','Out for Delivery','Delivered','Cancelled') DEFAULT 'Pending',
  `delivery_boy_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `delivery_orders`
--

INSERT INTO `delivery_orders` (`id`, `order_uuid`, `fullName`, `email`, `phone`, `address`, `city`, `instructions`, `order_items`, `subtotal`, `tax`, `total`, `status`, `delivery_boy_id`, `created_at`) VALUES
(6, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'ali', 'ali@gmail.com', '333', '333\n33\n33\n3\n', 'larkama', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', 6.99, 0.70, 7.69, 'Out for Delivery', NULL, '2025-10-27 15:28:19'),
(7, 'f0515bb3-b559-4db9-8725-fd7459f97ccd', 'ff', 'ff@gmail.com', '33', '\n33\n', '33', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":2,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', 13.98, 1.40, 15.38, 'Pending', NULL, '2025-10-27 15:46:49');

-- --------------------------------------------------------

--
-- Table structure for table `delivery_orders_history`
--

CREATE TABLE `delivery_orders_history` (
  `id` int(11) NOT NULL,
  `order_uuid` varchar(36) NOT NULL,
  `fullName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `order_items` longtext DEFAULT NULL,
  `subtotal` decimal(10,2) DEFAULT NULL,
  `tax` decimal(10,2) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `status` varchar(50) DEFAULT NULL,
  `delivery_boy_id` int(11) DEFAULT NULL,
  `timeline` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `delivery_orders_history`
--

INSERT INTO `delivery_orders_history` (`id`, `order_uuid`, `fullName`, `email`, `phone`, `address`, `city`, `instructions`, `order_items`, `subtotal`, `tax`, `total`, `status`, `delivery_boy_id`, `timeline`, `created_at`) VALUES
(1, 'e613244e-13da-4101-8127-e24db2e7a283', 'd', 'd@gmail.com', '333', '\n333\n\n', '33', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":2,\"image\":\"chocolate-cake.jpg\"}]', 13.98, 1.40, 15.38, 'Delivered', NULL, '[{\"id\":1,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T11:04:15.000Z\",\"notes\":null},{\"id\":2,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Cooking\",\"timestamp\":\"2025-10-27T11:04:31.000Z\",\"notes\":null},{\"id\":3,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Picked Up\",\"timestamp\":\"2025-10-27T11:04:40.000Z\",\"notes\":null},{\"id\":4,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Out for Delivery\",\"timestamp\":\"2025-10-27T11:04:53.000Z\",\"notes\":null},{\"id\":5,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Delivered\",\"timestamp\":\"2025-10-27T11:05:05.000Z\",\"notes\":null}]', '2025-10-27 11:05:05'),
(2, '22e12bee-39df-467e-80b8-d9124f287ca6', 'qq', 'qq@gmail.com', '33', '33', '33', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', 6.99, 0.70, 7.69, 'Delivered', NULL, '[{\"id\":6,\"order_uuid\":\"22e12bee-39df-467e-80b8-d9124f287ca6\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T11:20:10.000Z\",\"notes\":null},{\"id\":7,\"order_uuid\":\"22e12bee-39df-467e-80b8-d9124f287ca6\",\"status\":\"Cooking\",\"timestamp\":\"2025-10-27T11:20:19.000Z\",\"notes\":null},{\"id\":8,\"order_uuid\":\"22e12bee-39df-467e-80b8-d9124f287ca6\",\"status\":\"Picked Up\",\"timestamp\":\"2025-10-27T11:20:26.000Z\",\"notes\":null},{\"id\":9,\"order_uuid\":\"22e12bee-39df-467e-80b8-d9124f287ca6\",\"status\":\"Delivered\",\"timestamp\":\"2025-10-27T11:20:36.000Z\",\"notes\":null}]', '2025-10-27 11:20:36'),
(3, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', '[p', 'f@gmail.com', '33', '33', '333', '33', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', 6.99, 0.70, 7.69, 'Delivered', NULL, '[{\"id\":10,\"order_uuid\":\"230ec7b4-7cb9-4ec6-b453-5a6722dec98c\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T11:29:35.000Z\",\"notes\":null},{\"id\":11,\"order_uuid\":\"230ec7b4-7cb9-4ec6-b453-5a6722dec98c\",\"status\":\"Cooking\",\"timestamp\":\"2025-10-27T11:29:48.000Z\",\"notes\":null},{\"id\":12,\"order_uuid\":\"230ec7b4-7cb9-4ec6-b453-5a6722dec98c\",\"status\":\"Picked Up\",\"timestamp\":\"2025-10-27T13:36:38.000Z\",\"notes\":null},{\"id\":13,\"order_uuid\":\"230ec7b4-7cb9-4ec6-b453-5a6722dec98c\",\"status\":\"Delivered\",\"timestamp\":\"2025-10-27T13:36:49.000Z\",\"notes\":null}]', '2025-10-27 13:36:49'),
(4, '1109955c-0ac8-4609-9201-b0c75bcd8a69', 'specail ', 'specail@gmail.com', '03345405550-0-', 'larkana madina colony near  .... house \n', 'larkana ', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"},{\"name\":\"Caesar Salad\",\"price\":\"8.99\",\"quantity\":1,\"image\":\"caesar-salad.jpg\"}]', 15.98, 1.60, 17.58, 'Cancelled', NULL, '[{\"id\":14,\"order_uuid\":\"1109955c-0ac8-4609-9201-b0c75bcd8a69\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T15:07:57.000Z\",\"notes\":null},{\"id\":17,\"order_uuid\":\"1109955c-0ac8-4609-9201-b0c75bcd8a69\",\"status\":\"Cancelled\",\"timestamp\":\"2025-10-27T15:22:23.000Z\",\"notes\":null}]', '2025-10-27 15:22:23'),
(5, 'e613244e-13da-4101-8127-e24db2e7a283', 'd', 'd@gmail.com', '333', '\n333\n\n', '33', '', '[{\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":2,\"image\":\"chocolate-cake.jpg\"}]', 13.98, 1.40, 15.38, 'Cancelled', NULL, '[{\"id\":1,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T11:04:15.000Z\",\"notes\":null},{\"id\":2,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Cooking\",\"timestamp\":\"2025-10-27T11:04:31.000Z\",\"notes\":null},{\"id\":3,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Picked Up\",\"timestamp\":\"2025-10-27T11:04:40.000Z\",\"notes\":null},{\"id\":4,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Out for Delivery\",\"timestamp\":\"2025-10-27T11:04:53.000Z\",\"notes\":null},{\"id\":5,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Delivered\",\"timestamp\":\"2025-10-27T11:05:05.000Z\",\"notes\":null},{\"id\":15,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Pending\",\"timestamp\":\"2025-10-27T15:16:09.000Z\",\"notes\":null},{\"id\":16,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Cooking\",\"timestamp\":\"2025-10-27T15:22:20.000Z\",\"notes\":null},{\"id\":18,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"status\":\"Cancelled\",\"timestamp\":\"2025-10-27T15:22:27.000Z\",\"notes\":null}]', '2025-10-27 15:22:27');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `read_status` tinyint(1) DEFAULT 0,
  `date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `name`, `email`, `message`, `read_status`, `date`) VALUES
(1, 'y', 'y@gmail.com', '33', 0, '2025-10-27 11:02:31');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `uuid` varchar(36) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `fullName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `subtotal` decimal(10,2) DEFAULT NULL,
  `tax` decimal(10,2) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `uuid`, `user_id`, `fullName`, `email`, `phone`, `address`, `city`, `instructions`, `subtotal`, `tax`, `total`, `status`, `date`) VALUES
(1, 'f0515bb3-b559-4db9-8725-fd7459f97ccd', 1, 'ff', 'ff@gmail.com', '33', '\n33\n', '33', '', 13.98, 1.40, 15.38, 'In Delivery', '2025-10-27 15:46:41');

-- --------------------------------------------------------

--
-- Table structure for table `order_history`
--

CREATE TABLE `order_history` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `fullName` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `instructions` text DEFAULT NULL,
  `subtotal` decimal(10,2) DEFAULT NULL,
  `tax` decimal(10,2) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`items`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `order_uuid` varchar(36) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_history`
--

INSERT INTO `order_history` (`id`, `order_id`, `user_id`, `fullName`, `email`, `phone`, `address`, `city`, `instructions`, `subtotal`, `tax`, `total`, `status`, `items`, `created_at`, `order_uuid`) VALUES
(1, 0, NULL, 'd', 'd@gmail.com', '333', '\n333\n\n', '33', '', 13.98, 1.40, 15.38, 'Cancelled', '[{\"id\":1,\"order_uuid\":\"e613244e-13da-4101-8127-e24db2e7a283\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":2,\"image\":\"chocolate-cake.jpg\"}]', '2025-10-27 11:04:30', 'e613244e-13da-4101-8127-e24db2e7a283'),
(2, 0, 1, 'qq', 'qq@gmail.com', '33', '33', '33', '', 6.99, 0.70, 7.69, 'Delivered', '[{\"id\":2,\"order_uuid\":\"22e12bee-39df-467e-80b8-d9124f287ca6\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', '2025-10-27 11:20:19', '22e12bee-39df-467e-80b8-d9124f287ca6'),
(3, 0, 1, '[p', 'f@gmail.com', '33', '33', '333', '33', 6.99, 0.70, 7.69, 'Delivered', '[{\"id\":3,\"order_uuid\":\"230ec7b4-7cb9-4ec6-b453-5a6722dec98c\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', '2025-10-27 11:29:48', '230ec7b4-7cb9-4ec6-b453-5a6722dec98c'),
(4, 0, 1, 'specail ', 'specail@gmail.com', '03345405550-0-', 'larkana madina colony near  .... house \n', 'larkana ', '', 15.98, 1.60, 17.58, 'Cancelled', '[{\"id\":4,\"order_uuid\":\"1109955c-0ac8-4609-9201-b0c75bcd8a69\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"},{\"id\":5,\"order_uuid\":\"1109955c-0ac8-4609-9201-b0c75bcd8a69\",\"name\":\"Caesar Salad\",\"price\":\"8.99\",\"quantity\":1,\"image\":\"caesar-salad.jpg\"}]', '2025-10-27 15:22:23', '1109955c-0ac8-4609-9201-b0c75bcd8a69'),
(5, 0, 1, 'zain', 'zain@gmail.com', '333', '333\n\n', '33', '', 13.98, 1.40, 15.38, 'Rejected', '[{\"id\":6,\"order_uuid\":\"25ef9297-ed3f-4778-8447-90b0466a8f4c\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":2,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', '2025-10-27 15:28:33', '25ef9297-ed3f-4778-8447-90b0466a8f4c'),
(6, 0, 1, 'ali', 'ali@gmail.com', '333', '333\n33\n33\n3\n', 'larkama', '', 6.99, 0.70, 7.69, 'Out for Delivery', '[{\"id\":7,\"order_uuid\":\"eae3aaf3-7956-452b-a70f-dd1020bbe3c3\",\"name\":\"Chocolate Cake\",\"price\":\"6.99\",\"quantity\":1,\"image\":\"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s\"}]', '2025-10-27 15:28:42', 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_uuid` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_uuid`, `name`, `price`, `quantity`, `image`) VALUES
(1, 'e613244e-13da-4101-8127-e24db2e7a283', 'Chocolate Cake', 6.99, 2, 'chocolate-cake.jpg'),
(2, '22e12bee-39df-467e-80b8-d9124f287ca6', 'Chocolate Cake', 6.99, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s'),
(3, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', 'Chocolate Cake', 6.99, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s'),
(4, '1109955c-0ac8-4609-9201-b0c75bcd8a69', 'Chocolate Cake', 6.99, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s'),
(5, '1109955c-0ac8-4609-9201-b0c75bcd8a69', 'Caesar Salad', 8.99, 1, 'caesar-salad.jpg'),
(7, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'Chocolate Cake', 6.99, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s'),
(8, 'f0515bb3-b559-4db9-8725-fd7459f97ccd', 'Chocolate Cake', 6.99, 2, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s');

-- --------------------------------------------------------

--
-- Table structure for table `order_timeline`
--

CREATE TABLE `order_timeline` (
  `id` int(11) NOT NULL,
  `order_uuid` varchar(36) NOT NULL,
  `status` varchar(50) NOT NULL,
  `timestamp` timestamp NOT NULL DEFAULT current_timestamp(),
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_timeline`
--

INSERT INTO `order_timeline` (`id`, `order_uuid`, `status`, `timestamp`, `notes`) VALUES
(1, 'e613244e-13da-4101-8127-e24db2e7a283', 'Pending', '2025-10-27 11:04:15', NULL),
(2, 'e613244e-13da-4101-8127-e24db2e7a283', 'Cooking', '2025-10-27 11:04:31', NULL),
(3, 'e613244e-13da-4101-8127-e24db2e7a283', 'Picked Up', '2025-10-27 11:04:40', NULL),
(4, 'e613244e-13da-4101-8127-e24db2e7a283', 'Out for Delivery', '2025-10-27 11:04:53', NULL),
(5, 'e613244e-13da-4101-8127-e24db2e7a283', 'Delivered', '2025-10-27 11:05:05', NULL),
(6, '22e12bee-39df-467e-80b8-d9124f287ca6', 'Pending', '2025-10-27 11:20:10', NULL),
(7, '22e12bee-39df-467e-80b8-d9124f287ca6', 'Cooking', '2025-10-27 11:20:19', NULL),
(8, '22e12bee-39df-467e-80b8-d9124f287ca6', 'Picked Up', '2025-10-27 11:20:26', NULL),
(9, '22e12bee-39df-467e-80b8-d9124f287ca6', 'Delivered', '2025-10-27 11:20:36', NULL),
(10, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', 'Pending', '2025-10-27 11:29:35', NULL),
(11, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', 'Cooking', '2025-10-27 11:29:48', NULL),
(12, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', 'Picked Up', '2025-10-27 13:36:38', NULL),
(13, '230ec7b4-7cb9-4ec6-b453-5a6722dec98c', 'Delivered', '2025-10-27 13:36:49', NULL),
(14, '1109955c-0ac8-4609-9201-b0c75bcd8a69', 'Pending', '2025-10-27 15:07:57', NULL),
(15, 'e613244e-13da-4101-8127-e24db2e7a283', 'Pending', '2025-10-27 15:16:09', NULL),
(16, 'e613244e-13da-4101-8127-e24db2e7a283', 'Cooking', '2025-10-27 15:22:20', NULL),
(17, '1109955c-0ac8-4609-9201-b0c75bcd8a69', 'Cancelled', '2025-10-27 15:22:23', NULL),
(18, 'e613244e-13da-4101-8127-e24db2e7a283', 'Cancelled', '2025-10-27 15:22:27', NULL),
(19, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'Pending', '2025-10-27 15:28:19', NULL),
(20, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'Cooking', '2025-10-27 15:28:42', NULL),
(21, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'Picked Up', '2025-10-27 15:45:11', NULL),
(22, 'eae3aaf3-7956-452b-a70f-dd1020bbe3c3', 'Out for Delivery', '2025-10-27 15:45:18', NULL),
(23, 'f0515bb3-b559-4db9-8725-fd7459f97ccd', 'Pending', '2025-10-27 15:46:49', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `availability` enum('available','unavailable') DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `price`, `category`, `description`, `image`, `availability`, `created_at`) VALUES
(1, 'Margherita Pizza', 12.99, 'Pizza', 'Classic pizza with tomato sauce and mozzarella', 'pizza-margherita.jpg', 'available', '2025-10-27 10:45:36'),
(2, 'Pepperoni Pizza', 14.99, 'Pizza', 'Pizza with pepperoni and cheese', 'pizza-pepperoni.jpg', 'available', '2025-10-27 10:45:36'),
(3, 'Caesar Salad', 8.99, 'Salad', 'Fresh salad with caesar dressing', 'caesar-salad.jpg', 'available', '2025-10-27 10:45:36'),
(4, 'Chicken Burger', 10.99, 'mains', 'Juicy chicken burger with fries', 'https://www.google.com/url?sa=i&url=https%3A%2F%2Ffantabulosity.com%2Fcrispy-chicken-burger%2F&psig=AOvVaw0R6hwObfmh3T2i-hEjvn5n&ust=1761649834088000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCLCB0JafxJADFQAAAAAdAAAAABAE', 'available', '2025-10-27 10:45:36'),
(5, 'Chocolate Cake', 6.99, 'desserts', 'Rich chocolate cake slice', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtlX6jKOy0f0bZ7976olXPC1G8uQ0QmsQF6g&s', 'available', '2025-10-27 10:45:36');

-- --------------------------------------------------------

--
-- Table structure for table `subscribers`
--

CREATE TABLE `subscribers` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subscribers`
--

INSERT INTO `subscribers` (`id`, `email`, `date`) VALUES
(1, 'zain@gmail.com', '2025-10-27 11:02:45');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `created_at`) VALUES
(1, 'bhuttozaqin141@gmail.com', 'bhuttozaqin141@gmail.com', '$2b$10$dxQrWh5wQKzgaMHKXiLA2.ODDIGTcm6bgyVGBiJtgNEARtMBGVr9a', '2025-10-27 10:56:55');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `delivery_orders`
--
ALTER TABLE `delivery_orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_uuid` (`order_uuid`);

--
-- Indexes for table `delivery_orders_history`
--
ALTER TABLE `delivery_orders_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uuid` (`uuid`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_history`
--
ALTER TABLE `order_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_uuid` (`order_uuid`);

--
-- Indexes for table `order_timeline`
--
ALTER TABLE `order_timeline`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_uuid` (`order_uuid`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `subscribers`
--
ALTER TABLE `subscribers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `delivery_orders`
--
ALTER TABLE `delivery_orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `delivery_orders_history`
--
ALTER TABLE `delivery_orders_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `order_history`
--
ALTER TABLE `order_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `order_timeline`
--
ALTER TABLE `order_timeline`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `subscribers`
--
ALTER TABLE `subscribers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_history`
--
ALTER TABLE `order_history`
  ADD CONSTRAINT `order_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_uuid`) REFERENCES `orders` (`uuid`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
