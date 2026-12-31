export type LocalAd = {
  id: string;
  title: string;
  description: string;
  image?: string;
  url: string;
  badge?: string;
};

export const LOCAL_ADS: LocalAd[] = [
  {
    id: 'byaomontageaudio',
    title: 'Byao Montage Audio',
    description: 'Rekebisha sauti na montage kwa urahisi.',
    url: 'https://byaombemwamedi-creator.github.io/ByaoMontageAudio/',
    badge: 'App Yetu',
  },
  {
    id: 'byaostudiopro',
    title: 'Byao Studio Pro',
    description: 'Studio yako ya video na sauti mfukoni.',
    url: 'https://byaombemwamedi-creator.github.io/ByaoStudioPro/',
    badge: 'Pro',
  },
  {
    id: 'byaoudio',
    title: 'Byao Audio',
    description: 'Sikiliza na hifadhi sauti zako.',
    url: 'https://byaombemwamedi-creator.github.io/ByaoAudio/',
    badge: 'Audio',
  },
  {
    id: 'byaoboutique',
    title: 'Byao Boutique',
    description: 'Duka lako la mtandaoni kwa urahisi.',
    url: 'https://byaombemwamedi-creator.github.io/ByaoBoutique/',
    badge: 'Biashara',
  },
  {
    id: 'chatexpress',
    title: 'Chat Express',
    description: 'Mawasiliano ya haraka na salama.',
    url: 'https://byaombemwamedi-creator.github.io/Chatexpress/',
    badge: 'Chat',
  },
  {
    id: 'byaodico',
    title: 'Byao Dico',
    description: 'Kamusi na maneno kwa urahisi.',
    url: 'https://byaombemwamedi-creator.github.io/ByaoDico/',
    badge: 'Kamusi',
  },
  {
    id: 'bysotransfert',
    title: 'Byso Transfert',
    description: 'Hamisha faili kwa haraka.',
    url: 'https://byaombemwamedi-creator.github.io/BysoTransfert/',
    badge: 'Faili',
  },
  {
    id: 'byaorepair',
    title: 'Byao Repair',
    description: 'Msaada wa kurekebisha vifaa.',
    url: 'https://byaombemwamedi-creator.github.io/Byaorepair/',
    badge: 'Msaada',
  },
  {
    id: 'miniedition',
    title: 'Mini Edition',
    description: 'App nyepesi kwa kazi za haraka.',
    url: 'https://byaombemwamedi-creator.github.io/MiniEdition/',
    badge: 'Nyepesi',
  },
  {
    id: 'min-raux',
    title: 'Min-Raux',
    description: 'Zana za dijiti kwa urahisi.',
    url: 'https://byaombemwamedi-creator.github.io/Min-raux/',
    badge: 'Zana',
  },
  {
    id: 'maarifa',
    title: 'Maarifa',
    description: 'Elimu na maarifa muhimu.',
    url: 'https://byaombemwamedi-creator.github.io/Maarifa/',
    badge: 'Elimu',
  },
];

export function pickRandomAd(): LocalAd {
  return LOCAL_ADS[Math.floor(Math.random() * LOCAL_ADS.length)];
}
