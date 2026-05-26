const usersRouter = require('./usersRouter')
const orderRouter = require('./orderRouter')
const orderHistory = require('./orderHistoryRouter')

function routerApi(app){
    app.use("/users", usersRouter)
    app.use("/orders", orderRouter)
    app.use("/history/",orderHistory )
}

module.exports = routerApi