module.exports = {
    isLoggedIn(req, res, next) {
        if (!req.session.user) return res.redirect("/auth/login");
        next();
    },

    isAdmin(req, res, next) {
        if (!req.session.user || req.session.user.role !== "admin") return res.send("Access Denied");
        next();
    },

    isTeacher(req, res, next) {
        if (!req.session.user || req.session.user.role !== "teacher") return res.send("Access Denied");
        next();
    }
};
