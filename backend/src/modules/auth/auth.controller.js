import { createUserService, loginUserService } from "./auth.service.js";

const registerController = async (req, res) => {
    try {
        const { email, username, password } = req.body;

        const newUser = await createUserService(email, username, password);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (error) {
        return res.status(409).json({
            success: false,
            message: "user already exists"
        });
    }
};

const loginController = async (req, res) =>{
    try {
        const { email, password } = req.body;

        const result = await loginUserService(email, password);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            ...result
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }


}

export { registerController, loginController };