export interface Publication {
    slug: string;
    projectName: string;
    title: string;
    year: number;
    venue: string;
    authors: string[];
    images: {
      src: string;
      position: string;
    }[];
    links: {
      label: string;
      href: string;
    }[];
  }
  
  export const publications: Publication[] = [
    {
      slug: "massmov",
  
      projectName: "Mass.mov",
  
      title:
        "Passive Mechanical Interfaces for Movement-Based Interaction",
  
      year: 2026,
  
      venue: "arXiv preprint",
  
      authors: [
        "Jiawen Yao",
        "Yifan Zou",
        "Jiayu Fu",
        "Alan Pham",
        "Yue Jin",
        "Zhenglang Weng",
        "Chi Wang",
        "Liang He",
        "Ken Nakagaki"
      ],
  
      images: [
        {
          src: "/images/publications/massmov/mass1.png",
          position: "30% 50%"
        },
        {
          src: "/images/publications/massmov/mass2.png",
          position: "31% 50%"
        },
        {
          src: "/images/publications/massmov/mass3.png",
          position: "93% 50%"
        },
        {
          src: "/images/publications/massmov/mass4.png",
          position: "21% 50%"
        }
      ],
  
      links: [
        {
          label: "Paper",
          href: "https://arxiv.org/pdf/2611.38380"
        }
      ]
    }
  ];