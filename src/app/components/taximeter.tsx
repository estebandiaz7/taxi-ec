"use client";
import React, { useState, useEffect, useRef } from "react";

import { TaximeterProps as Props } from "./taximeter.types";
import { startMeter, stopMeter } from "../utils/taximeter.utils";
import { getCurrentFare } from "../utils/taximeter.utils";

const buttonStyle = {
  padding: "8px",
  marginRight: "8px",
  borderRadius: "8px",
};

const pStyle = {
  fontSize: "24px",
  fontWeight: "bold",
  marginBottom: "16px",
};

const Taximeter = (props: Props) => {
  const { className } = props;
  const [fare, setFare] = useState("$0.00");
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const currentFare = getCurrentFare();
        setFare(currentFare);
      }, 1000);
      return;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handleStart = () => {
    const result = startMeter();
    setFare(result);
    setIsRunning(true);
  };

  const handleStop = () => {
    const result = stopMeter();
    setFare(result);
    setIsRunning(false);
  };

  const handleReset = () => {
    setFare("$0.00");
    setIsRunning(false);
  };

  return (
    <div className={className}>
      <p id="cost" style={{ ...pStyle, textAlign: "center" }}>
        {fare}
      </p>
      <button style={buttonStyle} onClick={handleStart} disabled={isRunning}>
        Start
      </button>
      <button style={buttonStyle} onClick={handleStop} disabled={!isRunning}>
        Stop
      </button>
      <button style={buttonStyle} onClick={handleReset}>
        Reset
      </button>
    </div>
  );
};

export default Taximeter;
