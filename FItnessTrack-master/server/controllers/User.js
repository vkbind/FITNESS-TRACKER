import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { createError } from "../error.js";
import User from "../models/User.js";
import Workout from "../models/Workout.js";

dotenv.config();

export const UserRegister = async (req, res, next) => {
  try {
    console.log(req.body)
    const { email, password, name } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return next(createError(409, "Email is already in use."));
     console.log("checkpoint 2")
    let hashedPassword;
    try {
         hashedPassword=await bcrypt.hash(password,10);

    } catch (error) {
      //console.log(error);
        return res.status(500).json({error:error.message});
    }
     console.log("checkpoint 3")
    const user = new User({ name, email, password: hashedPassword });
     console.log("checkpoint 4")
    const createdUser = await user.save();
     console.log("checkpoint 5")
    const token = jwt.sign({ id: createdUser._id }, process.env.JWT, { expiresIn: "7d" });
    return res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
};

export const UserLogin = async (req, res, next) => {
  try {
    console.log(req.body)
    const { email, password } = req.body;
    //valid email and password
    if(!email || !password){
      return res.status(400).json({message:'Email and password are required'});
    }
    
    const user = await User.findOne({ email });
    if (!user) return next(createError(404, "User not found"));
    console.log(user)
     //payload
    const payload={
      email:user.email,
     id: user._id
    };
 console.log("checkpoint 4")
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return next(createError(403, "Incorrect password"));
 console.log("checkpoint 5")
    const token = jwt.sign(payload, process.env.JWT, { expiresIn: "7d" });
    return res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
};

export const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId);
    if (!user) return next(createError(404, "User not found"));

    const today = new Date();
    const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const [caloriesAgg, categoryAgg] = await Promise.all([
      Workout.aggregate([
        { $match: { user: user._id, date: { $gte: startToday, $lt: endToday } } },
        { $group: { _id: null, totalCaloriesBurnt: { $sum: "$caloriesBurned" } } },
      ]),
      Workout.aggregate([
        { $match: { user: user._id, date: { $gte: startToday, $lt: endToday } } },
        { $group: { _id: "$category", totalCaloriesBurnt: { $sum: "$caloriesBurned" } } },
      ]),
    ]);

    const totalWorkouts = await Workout.countDocuments({ user: userId, date: { $gte: startToday, $lt: endToday } });
    const totalCaloriesBurnt = caloriesAgg[0]?.totalCaloriesBurnt || 0;
    const avgCaloriesBurntPerWorkout = totalWorkouts ? totalCaloriesBurnt / totalWorkouts : 0;

    const pieChartData = categoryAgg.map((cat, i) => ({
      id: i,
      value: cat.totalCaloriesBurnt,
      label: cat._id,
    }));

    const weeklyStats = await Promise.all(
      Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today.getTime() - (6 - i) * 86400000);
        const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

        return Workout.aggregate([
          { $match: { user: user._id, date: { $gte: start, $lt: end } } },
          { $group: { _id: null, totalCaloriesBurnt: { $sum: "$caloriesBurned" } } },
        ]).then(res => ({
          label: `${date.getDate()}-${date.toLocaleString("default", { month: "short" })}`,
          calories: res[0]?.totalCaloriesBurnt || 0,
        }));
      })
    );

    return res.status(200).json({
      totalCaloriesBurnt,
      totalWorkouts,
      avgCaloriesBurntPerWorkout,
      totalWeeksCaloriesBurnt: {
        weeks: weeklyStats.map(w => w.label),
        caloriesBurned: weeklyStats.map(w => w.calories),
      },
      pieChartData,
    });
  } catch (err) {
    next(err);
  }
};

export const getWorkoutsByDate = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId);
    let date = req.query.date ? new Date(req.query.date) : new Date();
    if (!user) {
      return next(createError(404, "User not found"));
    }

    const startOfDay = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    const endOfDay = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() + 1
    );

    const todaysWorkouts = await Workout.find({
      user: user._id,   // ✅ fixed
      date: { $gte: startOfDay, $lt: endOfDay },
    });

    const totalCaloriesBurnt = todaysWorkouts.reduce(
      (total, workout) => total + workout.caloriesBurned,
      0
    );

    return res.status(200).json({ todaysWorkouts, totalCaloriesBurnt });
  } catch (err) {
    next(err);
  }
};


export const addWorkout = async (req, res, next) => {
  try {
    console.log(req.body)
    const userId = req.user?.id;
    const { workoutString } = req.body;
    if (!workoutString) return next(createError(400, "Workout string is missing"));

    const lines = workoutString.split(";").map(line => line.trim()).filter(Boolean);
    const parsedWorkouts = [];

    let currentCategory = "";
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.startsWith("#")) return next(createError(400, `Invalid format at line ${i + 1}`));

      const parts = line.split("\n").map(p => p.trim());
      if (parts.length < 5) return next(createError(400, `Incomplete workout at line ${i + 1}`));

      currentCategory = parts[0].substring(1).trim();
      const workoutDetails = parseWorkoutLine(parts);
      if (!workoutDetails) return next(createError(400, "Invalid workout format"));

      workoutDetails.category = currentCategory;
      workoutDetails.caloriesBurned = calculateCaloriesBurnt(workoutDetails);
      parsedWorkouts.push(workoutDetails);
    }
    console.log(parsedWorkouts)
    await Promise.all(
  parsedWorkouts.map(async w => {
    try {
      return await Workout.create({ ...w, user: userId });
    } catch (err) {
      console.error("Failed for:", w, err.message);
    }
  })
);
    return res.status(201).json({ message: "Workouts added successfully", workouts: parsedWorkouts });
  } catch (err) {
    next(err);
  }
};

// Function to parse workout details from a line
const parseWorkoutLine = (parts) => {
  try {
    return {
      workoutName: parts[1].substring(1).trim(),
      sets: parseInt(parts[2].split("sets")[0].substring(1).trim()),
      reps: parseInt(parts[2].split("sets")[1].split("reps")[0].substring(1).trim()),
      weight: parseFloat(parts[3].split("kg")[0].substring(1).trim()),
      duration: parseFloat(parts[4].split("min")[0].substring(1).trim()),
    };
  } catch {
    return null;
  }
};

const calculateCaloriesBurnt = ({ duration, weight }) => {
  const caloriesPerMinutePerKg = 0.1; // Adjust based on activity
  return duration * weight * caloriesPerMinutePerKg;
};
