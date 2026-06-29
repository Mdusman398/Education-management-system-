function checkStudent(req, res, next) {
    console.log(req.user.role);
    
    if (req.user.role === 'student') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'You are not authorized to perform this action'
        })
    }
}

export default checkStudent;