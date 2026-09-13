const verifyValidMeasures = (req, res, next) => {
    const {
        leftArm,
        rightArm,
        leftForearm,
        rightForearm,
        chest,
        abdomen,
        hip,
        leftThigh,
        rightThigh,
        leftCalf,
        rightCalf
    } = req.body;

    const newMeasure = {
        leftArm,
        rightArm,
        leftForearm,
        rightForearm,
        chest,
        abdomen,
        hip,
        leftThigh,
        rightThigh,
        leftCalf,
        rightCalf
    };

    req.body = newMeasure;
    next();
}

export {
    verifyValidMeasures
}