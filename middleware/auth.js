
import jwt from "jsonwebtoken";

const auth = (req, res, next) => {

    try {

        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                message: "Token Required"
            });
        }

        const actualToken = token.split(" ")[1];

        const decoded = jwt.verify(actualToken,process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid or Expired Token"
        });

    }

};

export default auth;
