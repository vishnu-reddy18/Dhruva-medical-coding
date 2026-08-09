import "./AppBackground.css";

export default function AppBackground() {
  const diagnoses = [
    {
      code: "A41.9",
      description: "Sepsis, unspecified organism",
    },
    {
      code: "I63.9",
      description: "Cerebral infarction",
    },
    {
      code: "I21.9",
      description: "Acute myocardial infarction",
    },
    {
      code: "S32.401",
      description: "Fracture of right acetabulum",
    },
    {
      code: "L98.424",
      description: "Ulcer with bone necrosis",
    },
  ];

  return (
    <>
      <div className="bg-gradient"></div>

      <div className="bg-grid"></div>

      <div className="bg-glow glow-1"></div>
      <div className="bg-glow glow-2"></div>

      <div className="bg-particles">
        {Array.from({ length: 45 }).map((_, index) => (
          <span
            key={index}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${8 + Math.random() * 8}s`,
            }}
          />
        ))}
      </div>

      <div className="bg-watermark">
  {Array.from({ length: 18 }).map((_, index) => {
    const diagnosis = diagnoses[index % diagnoses.length];

    const positions = [
      { left: "3%", top: "7%" },
      { left: "35%", top: "4%" },
      { left: "70%", top: "9%" },
      { left: "86%", top: "22%" },

      { left: "8%", top: "27%" },
      { left: "43%", top: "25%" },
      { left: "67%", top: "32%" },

      { left: "1%", top: "47%" },
      { left: "32%", top: "45%" },
      { left: "60%", top: "50%" },
      { left: "85%", top: "48%" },

      { left: "12%", top: "67%" },
      { left: "43%", top: "65%" },
      { left: "73%", top: "69%" },

      { left: "2%", top: "86%" },
      { left: "34%", top: "84%" },
      { left: "63%", top: "88%" },
      { left: "86%", top: "82%" },
    ];

    const position = positions[index];

    return (
      <div
        key={index}
        className="watermark-diagnosis"
        style={{
          left: position.left,
          top: position.top,
        }}
      >
        <span className="watermark-code">
          {diagnosis.code}
        </span>

        <span className="watermark-description">
          {diagnosis.description}
        </span>
      </div>
    );
  })}
</div>
    </>
  );
}
