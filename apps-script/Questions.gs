function getCategoryTargets_() {
  return {
    mission_tasks: 18,
    new_2026: 10,
    safety: 17,
    student_project: 5,
  };
}

function buildAttemptQuestions_(workDescription, totalQuestions) {
  const targets = getCategoryTargets_();
  const bank = getQuestionBank_();

  const selected = [];
  const selectedIds = {};

  function take(cat, count) {
    const pool = bank.filter((q) => q.category === cat);
    const picked = pickRandom_(pool.filter((q) => !selectedIds[q.id]), count);
    picked.forEach((q) => (selectedIds[q.id] = true));
    selected.push.apply(selected, picked);
  }

  take("mission_tasks", targets.mission_tasks);
  take("new_2026", targets.new_2026);
  take("safety", targets.safety);

  const studentQs = createStudentProjectQuestions_(workDescription).slice(
    0,
    targets.student_project,
  );
  studentQs.forEach((q) => (selectedIds[q.id] = true));
  selected.push.apply(selected, studentQs);

  if (selected.length < totalQuestions) {
    const remaining = bank.filter((q) => !selectedIds[q.id]);
    selected.push.apply(selected, pickRandom_(remaining, totalQuestions - selected.length));
  }

  return shuffle_(selected).slice(0, totalQuestions);
}

function createStudentProjectQuestions_(workDescription) {
  const wd = (workDescription || "").trim();
  const suffix = wd ? ' (“' + wd + '”)' : "";

  return [
    {
      id: "PJT-1",
      category: "student_project",
      type: "short_answer",
      graded: false,
      prompt: "In 1–2 sentences, describe what you’re working on right now.",
      correctAnswerText: "",
      explanation: "",
    },
    {
      id: "PJT-2",
      category: "student_project",
      type: "short_answer",
      graded: false,
      prompt: "List one safety risk that could apply to what you’re working on" + suffix + ".",
      correctAnswerText: "",
      explanation: "",
    },
    {
      id: "PJT-3",
      category: "student_project",
      type: "multiple_choice",
      graded: false,
      prompt: "Which area best matches what you’re working on today?" + suffix,
      choices: [
        "Mechanical",
        "Electrical",
        "Software/Controls",
        "Tether/C3",
        "Safety/Documentation",
        "Other",
      ],
      correctIndex: 0,
      explanation: "",
    },
    {
      id: "PJT-4",
      category: "student_project",
      type: "short_answer",
      graded: false,
      prompt: "What is one next step you plan to do after this quiz?",
      correctAnswerText: "",
      explanation: "",
    },
    {
      id: "PJT-5",
      category: "student_project",
      type: "short_answer",
      graded: false,
      prompt: "What is one rule/safety requirement you want to double-check in the manual?",
      correctAnswerText: "",
      explanation: "",
    },
  ];
}

function getQuestionBank_() {
  // Each attempt draws 50 questions randomized from this larger bank.
  // Explanations cite the manual page/rule where possible.
  return [
    // ---------------- Mission tasks (Manual p24 summary) ----------------
    mc_(
      "MT-001",
      "mission_tasks",
      "Task 1 includes which activity?",
      [
        "Collect species (basket stars and coral species) from the coral garden",
        "Install a power connector on the oil platform port",
        "Replace an eDNA sensor at the Holyrood subsea observatory",
        "Simulate an acoustic buoy release for whale-safe fishing gear",
      ],
      0,
      "Manual p24 (Task 1)",
    ),
    mc_(
      "MT-002",
      "mission_tasks",
      "Task 1 includes creating what type of product?",
      [
        "A 3D image of the coral garden (autonomously or manually via CAD)",
        "A 3D printed replacement thruster housing",
        "A 3D map of the wave tank floor",
        "A 3D model of the flume tank current profile",
      ],
      0,
      "Manual p24 (Task 1)",
    ),
    mc_(
      "MT-003",
      "mission_tasks",
      "In Task 1, maintaining position / flying a transect is used to create:",
      ["A video of the coral garden", "A buoy release signal", "A bubble curtain", "A cable route waypoint map"],
      0,
      "Manual p24 (Task 1)",
    ),
    mc_(
      "MT-004",
      "mission_tasks",
      "Task 2 includes determining the number of invasive European green crabs by:",
      [
        "Using image recognition or manual counting, then uploading to the Invasive Species form",
        "Using sonar to measure their depth",
        "Weighing the entire crab trap",
        "Using a laser rangefinder only",
      ],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-005",
      "mission_tasks",
      "Task 2 includes surveying what and measuring what feature?",
      ["An iceberg and its keel depth", "A coral garden and its temperature", "A wind farm and blade angle", "A lobster pot and its mass"],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-006",
      "mission_tasks",
      "Task 2 uses iceberg location, heading, and keel depth to determine:",
      ["Threat level to the four oil platforms", "Camera battery capacity", "Bubble curtain placement radius", "ROV maximum tether length"],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-007",
      "mission_tasks",
      "Task 2 includes which activity related to whale-safe fishing gear?",
      [
        "Simulate an acoustic release of a retrieval buoy and recover the lobster pot",
        "Install a micropile at the designated location",
        "Collect basket stars and coral species",
        "Remove the cover from an oil platform port",
      ],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-008",
      "mission_tasks",
      "Task 2 includes attaching a recovery line to:",
      [
        "The buoy anchor and returning the line to the surface/side of the pool",
        "The wind farm cable and returning it to the station table",
        "The coral garden frame and returning it to the seafloor",
        "The micropile and returning it to the ice tank",
      ],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-009",
      "mission_tasks",
      "Task 2 includes replacing which item and connecting it where?",
      [
        "An eDNA sensor, connecting the new sensor to the Holyrood subsea observatory",
        "A thruster, connecting it to the surface AC outlet",
        "A fuse, connecting it to a laptop USB port",
        "A buoy, connecting it to the wave generator",
      ],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-010",
      "mission_tasks",
      "Task 2 includes removing what from what?",
      [
        "Biofouling from the observatory’s camera",
        "Ice from the flume tank floor",
        "Oil from the bubble curtain hose",
        "Coral from the waypoint marker",
      ],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-011",
      "mission_tasks",
      "Task 3 includes placing a bubble curtain and installing a:",
      ["Micropile", "Lobster pot cage", "eDNA sensor", "Coral sample tray"],
      0,
      "Manual p24 (Task 3)",
    ),
    mc_(
      "MT-012",
      "mission_tasks",
      "Task 3 includes retrieving what and laying the cable through what?",
      [
        "A power connector; lay the cable through a waypoint",
        "A camera; lay the cable through an oil platform port",
        "A buoy; lay the cable through a coral garden transect",
        "A crab sample; lay the cable through a bubble curtain",
      ],
      0,
      "Manual p24 (Task 3)",
    ),
    mc_(
      "MT-013",
      "mission_tasks",
      "In Task 3, after removing the cover from the oil platform port, teams must:",
      ["Install the power connector", "Release a retrieval buoy", "Count green crabs", "Create a 3D coral model"],
      0,
      "Manual p24 (Task 3)",
    ),
    mc_(
      "MT-014",
      "mission_tasks",
      "Task 4 requires teams (prior to competition) to design and construct an operational:",
      ["Profiling float", "Bubble curtain", "Micropile driver", "Green crab trap"],
      0,
      "Manual p24 (Task 4)",
    ),
    mc_(
      "MT-015",
      "mission_tasks",
      "In Task 4, the float completes how many vertical profiles under the ice?",
      ["Two", "One", "Three", "Four"],
      0,
      "Manual p24 (Task 4)",
    ),
    mc_(
      "MT-016",
      "mission_tasks",
      "In Task 4, the float must maintain depth at:",
      ["2.5 meters and 40 cm", "4 meters and 1 meter", "85 meters and 5 meters", "30 cm and 115 volts"],
      0,
      "Manual p24 (Task 4)",
    ),
    mc_(
      "MT-017",
      "mission_tasks",
      "In Task 4, after recovery the float must:",
      ["Communicate data to the mission station", "Be powered from the surface supply", "Install the power connector", "Survey an iceberg keel depth"],
      0,
      "Manual p24 (Task 4)",
    ),
    mc_(
      "MT-018",
      "mission_tasks",
      "In Task 4, the data is graphed as:",
      ["Depth over time", "Temperature over salinity", "Heading over current", "Voltage over amperage"],
      0,
      "Manual p24 (Task 4)",
    ),
    mc_(
      "MT-019",
      "mission_tasks",
      "Which task includes removing biofouling from an observatory camera?",
      ["Task 2", "Task 1", "Task 3", "Task 4"],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-020",
      "mission_tasks",
      "Which task includes installing a micropile?",
      ["Task 3", "Task 1", "Task 2", "Task 4"],
      0,
      "Manual p24 (Task 3)",
    ),
    mc_(
      "MT-021",
      "mission_tasks",
      "Which task includes creating a 3D image of the coral garden?",
      ["Task 1", "Task 2", "Task 3", "Task 4"],
      0,
      "Manual p24 (Task 1)",
    ),
    mc_(
      "MT-022",
      "mission_tasks",
      "Which task includes surveying an iceberg?",
      ["Task 2", "Task 1", "Task 3", "Task 4"],
      0,
      "Manual p24 (Task 2)",
    ),
    mc_(
      "MT-023",
      "mission_tasks",
      "Which task includes placing a bubble curtain?",
      ["Task 3", "Task 1", "Task 2", "Task 4"],
      0,
      "Manual p24 (Task 3)",
    ),
    mc_(
      "MT-024",
      "mission_tasks",
      "Which task includes collecting basket stars and coral species?",
      ["Task 1", "Task 2", "Task 3", "Task 4"],
      0,
      "Manual p24 (Task 1)",
    ),

    // ---------------- What's new for 2026 ----------------
    mc_(
      "N26-001",
      "new_2026",
      "NEW for 2026: Which venues are mentioned for the World Championship?",
      ["Ice tank, wave tank, and flume tank", "Ice tank only", "Wave tank only", "Open ocean only"],
      0,
      "Manual p9",
    ),
    mc_(
      "N26-002",
      "new_2026",
      "NEW for 2026: How many attempts do companies get at each product demo task at Worlds?",
      ["One attempt", "Two attempts", "Three attempts", "Unlimited attempts"],
      0,
      "Manual p9",
    ),
    mc_(
      "N26-003",
      "new_2026",
      "NOTE for 2026: Explorer companies are encouraged to contact their:",
      ["Regional coordinator", "Pool lifeguard", "Ship captain", "Media sponsor"],
      0,
      "Manual p8",
    ),
    mc_(
      "N26-004",
      "new_2026",
      "NOTE for 2026 (CCC-004E): What is required for piloting the ROV?",
      [
        "Cameras are required; pilots are penalized for looking into the pool",
        "A periscope is required; pilots must look into the pool",
        "A sonar-only feed is required",
        "No cameras are allowed",
      ],
      0,
      "Manual p87 (CCC-004E note)",
    ),
    mc_(
      "N26-005",
      "new_2026",
      "NOTE for 2026: Companies advancing to Worlds must submit a JSEA and also:",
      [
        "Bring their JSEA to onsite safety inspection (they will not pass without it)",
        "Submit JSEA only inside the marketing display",
        "Email JSEA only after the product demonstration",
        "Skip JSEA if they have a SID",
      ],
      0,
      "Manual safety notes (JSEA)",
    ),
    mc_(
      "N26-006",
      "new_2026",
      "NOTE for 2026: The JSEA should focus on:",
      ["Deck/dive (pool side) operations only", "Shop/tool safety while building only", "Travel safety only", "CAD workflow only"],
      0,
      "Manual safety notes (JSEA scope)",
    ),
    mc_(
      "N26-007",
      "new_2026",
      "NOTE for 2026: Any electrical or fluid powered device on the ROV MUST be:",
      [
        "Documented on a SID; otherwise it cannot be used in competition",
        "Hidden inside an opaque enclosure",
        "Powered from the surface AC outlet",
        "Approved verbally by a judge",
      ],
      0,
      "Manual safety notes (SID requirement)",
    ),
    mc_(
      "N26-008",
      "new_2026",
      "NOTE for 2026: MATE highly recommends onboard electronic enclosures be:",
      ["Transparent/see-through so inspectors can see inside", "Opaque to protect IP", "Wrapped in tape", "Metal only"],
      0,
      "Manual safety notes (transparent enclosures)",
    ),
    mc_(
      "N26-009",
      "new_2026",
      "NOTE for 2026: At Worlds, carts may not reach all areas, so teams should:",
      ["Not rely on carts to transport equipment", "Only bring carts and no other transport", "Leave equipment at the hotel", "Use powered winches for transport"],
      0,
      "Manual safety notes (carts)",
    ),
    mc_(
      "N26-010",
      "new_2026",
      "In 2026 at Worlds, MATE will supply compressed air at each station and teams connect via:",
      ["A standard ¼-inch NPT male fitting", "A USB-C cable", "An Anderson Power Connector", "A proprietary quick-connect only"],
      0,
      "Manual p88 (compressed air)",
    ),
    mc_(
      "N26-011",
      "new_2026",
      "At Worlds, floats operate in which venue?",
      ["Ice tank", "Wave tank", "Flume tank", "None (floats are not used)"],
      0,
      "Manual p9",
    ),
    mc_(
      "N26-012",
      "new_2026",
      "At Worlds, ROVs operate in which venues?",
      ["Wave tank and flume tank", "Ice tank only", "Flume tank only", "Wave tank only"],
      0,
      "Manual p9",
    ),

    // ---------------- Safety (rules/specs) ----------------
    // Power + C3
    tf_(
      "SF-001",
      "safety",
      "CCC-001: MATE provides one GFI-protected outlet (nominal 115VAC, 60Hz, 15A max) for surface support equipment.",
      true,
      "Manual p87 (CCC-001)",
    ),
    tf_(
      "SF-002",
      "safety",
      "CCC-001: The provided AC outlet CAN be used to directly or indirectly power the vehicle.",
      false,
      "Manual p87 (CCC-001)",
    ),
    tf_(
      "SF-003",
      "safety",
      "ELEC-001E: All power provided to the ROV system through an external connection must come from the MATE competition power supply.",
      true,
      "ELEC-001E",
    ),
    tf_(
      "SF-004",
      "safety",
      "ELEC-002E: The ROV system must be capable of operating off a MATE supply with a nominal voltage of 48 VDC.",
      true,
      "ELEC-002E",
    ),
    tf_(
      "SF-005",
      "safety",
      "ELEC-003E: The supply voltage must be delivered to the ROV without modification; no conversion is allowed before it arrives at the ROV system bus.",
      true,
      "ELEC-003E",
    ),
    tf_(
      "SF-006",
      "safety",
      "ELEC-006E: Voltage may not be increased above the nominal 48 volts anywhere in the ROV system.",
      true,
      "ELEC-006E",
    ),
    tf_(
      "SF-007",
      "safety",
      "ELEC-007E: Sonar systems that generate voltages above 48V nominal via DC/DC conversion are permitted.",
      false,
      "ELEC-007E",
    ),
    tf_(
      "SF-008",
      "safety",
      "ELEC-009E: ROVs will be limited to 30 amps at 48 volts.",
      true,
      "ELEC-009E",
    ),
    tf_(
      "SF-009",
      "safety",
      "ELEC-010E: ROV systems are allowed one replacement fuse during the product demonstration.",
      true,
      "ELEC-010E",
    ),
    mc_(
      "SF-010",
      "safety",
      "ELEC-011E: Power supply connections will be which type of connector?",
      ["Anderson Power Connectors", "USB-A", "RJ45 Ethernet", "¼-inch NPT"],
      0,
      "ELEC-011E",
    ),
    tf_(
      "SF-011",
      "safety",
      "ELEC-012E: The power supply may be located up to 1 meter from the station table.",
      true,
      "ELEC-012E",
    ),
    tf_(
      "SF-012",
      "safety",
      "ELEC-020E: Onboard electrical power (power not provided by the tether) is allowed on the primary ROV.",
      false,
      "ELEC-020E",
    ),
    mc_(
      "SF-013",
      "safety",
      "ELEC-021E: If the ROV is disconnected from the surface supply, it must stop functioning in:",
      ["Less than 5 seconds", "Less than 30 seconds", "Less than 2 minutes", "Any time (no requirement)"],
      0,
      "ELEC-021E",
    ),
    tf_(
      "SF-014",
      "safety",
      "CCC-004E: USB cameras plugged directly into laptops are allowed.",
      false,
      "Manual p87 (CCC-004E)",
    ),
    mc_(
      "SF-015",
      "safety",
      "CCC-004E: If using a USB camera, power must ultimately come from:",
      ["The MATE 48V supply (converted on the ROV as needed)", "A laptop USB port", "Any wall outlet", "Any loose battery pack"],
      0,
      "Manual p87 (CCC-004E)",
    ),
    tf_(
      "SF-016",
      "safety",
      "CCC-007E: Any device plugged into the provided AC outlet can only provide C3 functions and cannot provide power to the ROV.",
      true,
      "Manual p88 (CCC-007E)",
    ),
    tf_(
      "SF-017",
      "safety",
      "CCC-008E: Large monitors must be secured/stable; glass faceplates are not permitted.",
      true,
      "Manual p88 (CCC-008E)",
    ),

    // Mechanical
    tf_("SF-020", "safety", "MECH-002: ROVs are limited to 35 kg maximum weight in air.", true, "MECH-002"),
    tf_("SF-021", "safety", "MECH-003E: At Worlds, ROVs must be capable of operating in a maximum pool depth of 4 meters.", true, "MECH-003E"),
    tf_("SF-022", "safety", "MECH-004: The ROV system must be launched and recovered manually; powered winches/cranes cannot be used.", true, "MECH-004"),
    tf_("SF-023", "safety", "MECH-006: Propellers must be shrouded and have thruster guards.", true, "MECH-006"),
    tf_("SF-024", "safety", "MECH-007: “Sharps” (sharp edges/points) are allowed on the ROV if covered with tape.", false, "MECH-007"),
    tf_("SF-025", "safety", "MECH-008: Gear assemblies must be fully shrouded to IP-20 standards.", true, "MECH-008"),

    // Operations
    tf_("SF-030", "safety", "OPER-005: World Championship pools have a flat, smooth bottom.", true, "OPER-005"),
    mc_(
      "SF-031",
      "safety",
      "OPER-007: How many people may be on the pool deck to operate the ROV system?",
      ["At least 3, not more than 6", "At least 1, not more than 3", "Exactly 10", "No limit"],
      0,
      "OPER-007",
    ),
    tf_(
      "SF-032",
      "safety",
      "OPER-008: Measurement devices must be calibrated by company members; mentors/advisors may not perform calibration.",
      true,
      "OPER-008",
    ),
    tf_(
      "SF-033",
      "safety",
      "OPER-009: System maintenance during field operations must not be done by company mentors/advisors.",
      true,
      "OPER-009",
    ),

    // Exposed connections / motors
    tf_(
      "SF-040",
      "safety",
      "ELEC-018E: Electrical connections exposed to water and not sealed are not permitted to enter the water.",
      true,
      "ELEC-018E",
    ),
    tf_(
      "SF-041",
      "safety",
      "ELEC-018E: Taping a connection with electrical tape only counts as a sealed connection.",
      false,
      "ELEC-018E",
    ),
    tf_(
      "SF-042",
      "safety",
      "ELEC-019E: “Disposable motors” (exposed motors with no waterproofing) are not permitted.",
      true,
      "ELEC-019E",
    ),

    // Fluid power
    tf_("SF-050", "safety", "FLUID-001: Hydraulic fluid must be water only.", true, "FLUID-001"),
    mc_(
      "SF-051",
      "safety",
      "FLUID-002: Maximum hydraulic pressure allowed is:",
      ["10.33 bars (150 psig)", "2.75 bars (40 psig)", "83 bars (1200 psig)", "30 amps (48 volts)"],
      0,
      "FLUID-002",
    ),
    mc_(
      "SF-052",
      "safety",
      "FLUID-005: Pneumatic fluid allowed is:",
      ["Compressed air or inert gas only", "Oxygen only", "CO2 only", "Any gas (no restriction)"],
      0,
      "FLUID-005",
    ),
    tf_("SF-053", "safety", "FLUID-006: Maximum pneumatic pressure allowed is 2.75 bars (40 psig).", true, "FLUID-006"),
    tf_("SF-054", "safety", "FLUID-009: Pressurized cylinders (SCUBA tanks) are allowed.", false, "FLUID-009"),
    tf_(
      "SF-055",
      "safety",
      "FLUID-010: Electronics housings may be pressurized as long as they stay below 2.75 bars.",
      false,
      "FLUID-010",
    ),
    tf_(
      "SF-056",
      "safety",
      "FLUID-013: Teams using hydraulics/pneumatics are required to take and pass an online quiz with a score of 100%.",
      true,
      "FLUID-013",
    ),

    // Non-ROV device (profiling float)
    mc_(
      "SF-060",
      "safety",
      "NRD-001: The vertical profiling float (non-ROV device) can be powered how?",
      ["It cannot be powered from the surface; if powered it must use onboard batteries", "Only from the surface AC outlet", "Only from a laptop USB port", "Only from the 48V tether supply"],
      0,
      "NRD-001",
    ),
    mc_(
      "SF-061",
      "safety",
      "NRD-001: For the profiling float, voltage is limited to:",
      ["12 VDC max (and 5 A max)", "24 VDC max (and 10 A max)", "48 VDC max (and 30 A max)", "115 VAC max (and 15 A max)"],
      0,
      "NRD-001",
    ),
  ];
}

function mc_(id, category, prompt, choices, correctIndex, source) {
  return {
    id: id,
    category: category,
    type: "multiple_choice",
    prompt: prompt,
    choices: choices,
    correctIndex: correctIndex,
    graded: true,
    explanation: source || "",
  };
}

function tf_(id, category, statement, correctIsTrue, source) {
  return {
    id: id,
    category: category,
    type: "true_false",
    prompt: statement,
    choices: ["True", "False"],
    correctIndex: correctIsTrue ? 0 : 1,
    graded: true,
    explanation: source || "",
  };
}

function shuffle_(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function pickRandom_(arr, n) {
  if (!arr || !arr.length || n <= 0) return [];
  return shuffle_(arr).slice(0, Math.min(n, arr.length));
}

