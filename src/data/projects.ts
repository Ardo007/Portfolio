import type { Project } from './types'

export const projects: Project[] = [
  {
    id: 'filterpass',
    name: 'FilterPass',
    navLabel: 'FilterPass',
    tagline: 'Is that voice real?',
    problem:
      'AI-made voices can be hard to tell from real ones, especially on a live call. FilterPass listens in real time and scores how likely a voice is to be synthetic.',
    steps: [
      {
        title: 'Listen',
        body: 'The phone app takes audio from the microphone, or from a call on Android.',
      },
      {
        title: 'Stream',
        body: 'It sends the sound to a detection server in small pieces while you listen.',
      },
      {
        title: 'Score',
        body: 'The score updates as more of the voice is heard, smoothed so it does not jump about.',
      },
    ],
    note: 'A score is a warning, not proof.',
    role: 'I worked on audio augmentation for the training data: noise, reverb, phone-band filtering, codec loss and packet loss. I also benchmarked Wav2Vec2-based models, and handled integration and end-to-end testing.',
    team: 'Built with Jaylou Rasanobe and Khahn Duy Nguyen.',
    stack: ['Python', 'PyTorch', 'Wav2Vec2', 'React Native', 'Expo', 'TypeScript', 'Kotlin'],
    repo: 'https://github.com/MeNMaHomies/filterpass-mobile',
    visual: 'waveform',
  },
  {
    id: 'dns-tunneling',
    name: 'DNS Tunneling Detection',
    navLabel: 'DNS Tunneling',
    tagline: 'Finding data hidden in DNS',
    problem:
      'Attackers can hide data or a command channel inside ordinary-looking DNS queries. This UTS project picks those queries out of live network traffic.',
    steps: [
      {
        title: 'Traffic capture',
        label: 'Capture',
        body: 'dumpcap records live traffic in 30-second chunks.',
      },
      {
        title: 'Zeek DNS logs',
        label: 'Zeek logs',
        body: 'Zeek turns each chunk into structured DNS records.',
      },
      {
        title: 'Trained model',
        label: 'Model',
        body: 'A BiLSTM with attention scores each query on its name, its response and how its domain behaved over 60 seconds.',
      },
      {
        title: 'Verdict',
        label: 'Verdict',
        body: 'Scores are averaged per domain, and each minute is marked benign or tunnel.',
      },
    ],
    note: 'Known limits: it can miss tunnel families it was not trained on, and it wrongly flags reverse DNS lookups.',
    role: "I built the traffic capture and Zeek processing, the feature extraction and the live web app. I also trained and evaluated the model on Zeek features, building on a teammate's first version.",
    team: 'A UTS team project.',
    stack: ['Python', 'TensorFlow/Keras', 'Zeek', 'Docker', 'Wireshark', 'Flask'],
    repo: 'https://github.com/Ardo007/Internetworking-Project',
    visual: 'pipeline',
  },
]
