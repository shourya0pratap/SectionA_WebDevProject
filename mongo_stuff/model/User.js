const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minLength: [3, "Name must be at least 3 characters long"],
      maxLength: [100, "Name must be at most 100 characters long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minLength: [3, "Email must be at least 3 characters long"],
      maxLength: [100, "Email must be at most 100 characters long"],
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    role: {
      type: String,
      enum: ["user", "admin", "superadmin"],
      default: "user",
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: [3, "Password must be at least 3 characters long"],
      maxLength: [100, "Password must be at most 100 characters long"],
      select: false,
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      minLength: [10, "Phone must be at least 10 characters long"],
      maxLength: [12, "Phone must be at most 12 characters long"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre("validate", async function () {
  if (this.id === undefined || this.id === null) {
    const lastUser = await this.constructor
      .findOne()
      .sort({ id: -1 })
      .select("id")
      .lean();
    this.id = lastUser && typeof lastUser.id === "number" ? lastUser.id + 1 : 1;
  }
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
