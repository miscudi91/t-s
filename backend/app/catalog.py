CATEGORIES = [
    # Root
    {"id": 1, "parent_id": None, "slug": "computers-and-networks", "name": "Компьютеры и сети", "match": []},
    {"id": 2, "parent_id": None, "slug": "components", "name": "Комплектующие", "match": []},
    {"id": 3, "parent_id": None, "slug": "peripherals-and-gaming", "name": "Периферия и гейминг", "match": []},

    # Computers and networks
    {"id": 10, "parent_id": 1, "slug": "computers", "name": "Компьютеры и ноутбуки", "match": []},
    {"id": 11, "parent_id": 1, "slug": "monitors-and-displays", "name": "Мониторы и дисплеи", "match": []},
    {"id": 12, "parent_id": 1, "slug": "network", "name": "Сетевое оборудование", "match": []},
    {"id": 13, "parent_id": 1, "slug": "storage", "name": "Накопители и носители", "match": []},

    # Components
    {"id": 20, "parent_id": 2, "slug": "main-components", "name": "Основные компоненты", "match": []},
    {"id": 21, "parent_id": 2, "slug": "power-and-cases", "name": "Корпуса и питание", "match": []},
    {"id": 22, "parent_id": 2, "slug": "cooling-and-thermal", "name": "Охлаждение и термоматериалы", "match": []},
    {"id": 23, "parent_id": 2, "slug": "expansion", "name": "Платы расширения", "match": []},

    # Peripherals and gaming
    {"id": 30, "parent_id": 3, "slug": "input", "name": "Устройства ввода", "match": []},
    {"id": 31, "parent_id": 3, "slug": "audio", "name": "Аудио", "match": []},
    {"id": 32, "parent_id": 3, "slug": "gaming", "name": "Гейминг", "match": []},
    {"id": 33, "parent_id": 3, "slug": "cameras", "name": "Камеры и стрим", "match": []},

    # Leaf: Computers and networks
    {"id": 100, "parent_id": 10, "slug": "desktop-pc", "name": "Настольные ПК", "match": [r"системный блок", r"\bpc\b", r"desktop"]},
    {"id": 101, "parent_id": 10, "slug": "laptops", "name": "Ноутбуки", "match": [r"ноутбук", r"laptop"]},
    {"id": 102, "parent_id": 10, "slug": "mini-pc", "name": "Мини-ПК", "match": [r"mini\s?pc", r"мини[- ]?пк", r"nettop", r"nuc"]},
    {"id": 103, "parent_id": 10, "slug": "all-in-one", "name": "Моноблоки", "match": [r"моноблок", r"all[- ]?in[- ]?one"]},
    {"id": 104, "parent_id": 10, "slug": "servers", "name": "Серверы", "match": [r"сервер", r"\bserver\b"]},

    {"id": 110, "parent_id": 11, "slug": "monitors", "name": "Мониторы", "match": [r"монитор", r"\bmonitor\b", r"\bdisplay\b"]},

    {"id": 120, "parent_id": 12, "slug": "routers", "name": "Wi-Fi роутеры", "match": [r"роутер", r"\brouter\b", r"\bwi[- ]?fi\b", r"\bwifi\b"]},
    {"id": 121, "parent_id": 12, "slug": "switches", "name": "Коммутаторы и свичи", "match": [r"коммутатор", r"\bswitch\b"]},
    {"id": 122, "parent_id": 12, "slug": "network-adapters", "name": "Сетевые адаптеры", "match": [r"сетев(ой|ая) адаптер", r"\bnic\b", r"\blan\b", r"\bethernet\b"]},

    {"id": 130, "parent_id": 13, "slug": "ssd", "name": "SSD", "match": [r"\bssd\b", r"\bnvme\b", r"m\.2"]},
    {"id": 131, "parent_id": 13, "slug": "hdd", "name": "HDD", "match": [r"\bhdd\b", r"жестк"]},
    {"id": 132, "parent_id": 13, "slug": "external-drives", "name": "Внешние диски", "match": [r"внешн", r"external", r"portable"]},
    {"id": 133, "parent_id": 13, "slug": "flash", "name": "Флеш-накопители", "match": [r"flash", r"usb", r"флеш", r"флэш"]},

    # Leaf: Components
    {"id": 200, "parent_id": 20, "slug": "processors", "name": "Процессоры", "match": [r"процессор", r"\bcpu\b", r"\bcore i\d", r"\bryzen\b"]},
    {"id": 201, "parent_id": 20, "slug": "graphics-cards", "name": "Видеокарты", "match": [r"видеокарта", r"\bgpu\b", r"\brtx\b", r"\bgtx\b", r"radeon", r"geforce"]},
    {"id": 202, "parent_id": 20, "slug": "motherboards", "name": "Материнские платы", "match": [r"материн", r"motherboard"]},
    {"id": 203, "parent_id": 20, "slug": "memory", "name": "Оперативная память", "match": [r"\bddr", r"\bозу\b", r"\bram\b", r"память"]},

    {"id": 210, "parent_id": 21, "slug": "power-supplies", "name": "Блоки питания", "match": [r"блок питания", r"\bpsu\b", r"power supply"]},
    {"id": 211, "parent_id": 21, "slug": "cases", "name": "Корпуса", "match": [r"корпус", r"\bcase\b", r"tower"]},

    {"id": 220, "parent_id": 22, "slug": "cooling", "name": "Системы охлаждения", "match": [r"кулер", r"cooler", r"cooling", r"vent", r"fan", r"radiator", r"liquid", r"\baio\b"]},
    {"id": 221, "parent_id": 22, "slug": "thermal", "name": "Термопрокладки и пасты", "match": [r"термопроклад", r"термопаста", r"thermal pad", r"thermal paste"]},

    {"id": 230, "parent_id": 23, "slug": "sound-cards", "name": "Звуковые карты", "match": [r"sound card", r"звуков"]},
    {"id": 231, "parent_id": 23, "slug": "capture-cards", "name": "Карты захвата", "match": [r"capture", r"захват", r"видеозахват"]},

    # Leaf: Peripherals and gaming
    {"id": 300, "parent_id": 30, "slug": "keyboards", "name": "Клавиатуры", "match": [r"клавиатур", r"keyboard"]},
    {"id": 301, "parent_id": 30, "slug": "mice", "name": "Мыши", "match": [r"\bмыш\b", r"\bmouse\b"]},
    {"id": 302, "parent_id": 30, "slug": "gamepads", "name": "Геймпады и контроллеры", "match": [r"геймпад", r"gamepad", r"controller"]},
    {"id": 303, "parent_id": 30, "slug": "mousepads", "name": "Коврики для мыши", "match": [r"коврик", r"mousepad"]},

    {"id": 310, "parent_id": 31, "slug": "headsets", "name": "Наушники и гарнитуры", "match": [r"науш", r"headset", r"headphone"]},
    {"id": 311, "parent_id": 31, "slug": "speakers", "name": "Акустика и колонки", "match": [r"колонк", r"speaker", r"акустик"]},
    {"id": 312, "parent_id": 31, "slug": "microphones", "name": "Микрофоны", "match": [r"микрофон", r"microphone"]},

    {"id": 320, "parent_id": 32, "slug": "gaming-chairs", "name": "Игровые кресла", "match": [r"кресл", r"chair"]},
    {"id": 321, "parent_id": 32, "slug": "gaming-desks", "name": "Игровые столы", "match": [r"игров(ой|ые) стол", r"\bdesk\b"]},

    {"id": 330, "parent_id": 33, "slug": "webcams", "name": "Веб-камеры", "match": [r"веб[- ]?кам", r"webcam"]},

    # Fallback
    {"id": 999, "parent_id": 2, "slug": "other", "name": "Другое", "match": []},
]

DEFAULT_CATEGORY_ID = 999

BRANDS = [
    "Intel", "AMD", "NVIDIA", "GeForce", "Radeon", "ASUS", "MSI", "Gigabyte", "Corsair", "Samsung",
    "Thermalright", "Kingston", "Crucial", "Seagate", "WD", "Western Digital", "ASRock", "NZXT",
    "Lian Li", "Noctua", "be quiet", "Cooler Master", "XFX", "Phanteks", "DeepCool", "Logitech", "Razer",
    "AOC", "LG", "Dell", "HP", "Acer", "Lenovo", "ASUS ROG", "Zotac", "Palit",
]

LEAF_CATEGORIES = [c for c in CATEGORIES if c["match"]]
