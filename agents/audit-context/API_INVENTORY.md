# API Inventory — Minipahadganj

Base URL:
https://mop-management-system.onrender.com

## Authentication
POST /auth/login
POST auth/register
GET /auth/logout
POST /auth/refresh
GET /fetch/fetchUser

## Menu
GET /fetch/fetchMenu
POST /provider/menuUpload
PATCH /provider/updateMenu/:menuId
DELETE /provider/deleteMenu/:menuId

Menu create/update body:
{ type, options, special }

## Users and provider
GET /provider/getAllUsers?page=:page&limit=:limit&search=:search
POST /provider/registerUser
DELETE /provider/deleteUser/:id
POST /provider/resetUserPassword/:id
PATCH /provider/assignPlan/:customerId
GET /provider/analytics
GET /provider/getPendingPayment
GET /provider/getUsersWithoutOrders?date=:date
GET /provider/generateQRToken
POST /provider/mealWastageCharge
POST /provider/announceMsg

## Plans
GET /plans
POST /plans
PATCH /plans/:id
DELETE /plans/:id

Plan fields:
{ name, monthlyPrice, breakfastPrice, lunchPrice, dinnerPrice, isDefault }

## Payments
POST /payment/addAmount/:customerId

## Orders
POST /order/placeOrder
GET /order/myOrders
GET /order/ordersForToday
GET /order/getAllOrders
GET /order/latestOrder
GET /order/getOrderByUser/:userId
POST /order/getOrdersByDate
PATCH /provider/updateOrder/:orderId
PUT /order/cancelOrder/:orderId
POST /order/cancelOrdersByProvider
PUT /order/seenOrder/:orderId
PUT /order/orderDelivered/:orderId
PUT /order/markOrdersSeen
PUT /order/markOrdersDelivered
PUT /order/scanAndDelivered
DELETE /order/deleteOrder/:orderId

## Notifications
GET /notifications/getAll
DELETE /notifications/clearAll
DELETE /notifications/delete/:id
POST /notifications/save-token
DELETE /notifications/delete-token
POST /notifications/meal-skip

## Feedback
GET /feedback/status
POST /feedback

## Profile
POST /profile/editPass
PUT /profile/editInfo

## Confirmed request bodies
POST /auth/login:
{ email, password }

POST /auth/register:
{ name, email, password }

POST /provider/registerUser:
{ name, email, password, planId }

PATCH /provider/assignPlan/:customerId:
{ planId }

POST /payment/addAmount/:customerId:
{ amount }

POST /order/placeOrder:
{ items, type, isAddOn, orderedFor, message }

PATCH /order/updateOrder/:orderId:
{ items, orderedFor, message }

POST /order/getOrdersByDate:
{ date }

POST /order/cancelOrdersByProvider:
{ orderIds }

PUT /order/markOrdersSeen:
{ orderIds }

PUT /order/markOrdersDelivered:
{ orderIds }

PUT /order/scanAndDelivered:
{ qrToken }

POST /provider/menuUpload:
{ type, options, special }

PATCH /provider/updateMenu/:menuId:
{ type, options, special }

POST /provider/mealWastageCharge:
{ entries: customerId }

POST /provider/announceMsg:
{ message }

POST /plans:
{ name, monthlyPrice, breakfastPrice, lunchPrice, dinnerPrice, isDefault }

## Important
This inventory describes frontend-observed requests only.
Backend validation, response schemas, database models and business rules
remain unverified.
Do not execute write endpoints during static analysis.
