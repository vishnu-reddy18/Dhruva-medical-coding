import "./Logo.css";

import logo from "../../assets/logo/logo.png";

interface LogoProps {
  size?: "small" | "medium" | "large";
}

export default function Logo({ size = "large" }: LogoProps) {
  return (
    <div className={`logo logo-${size}`}>
      <img src={logo} alt="Dhruva Medical Coding" />
    </div>
  );
}
