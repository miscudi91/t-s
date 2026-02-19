CATEGORIES = [
    {"slug": "computers-and-networks", "name": "Компьютеры и сети", "parent": None},
    {"slug": "components", "name": "Комплектующие", "parent": None},
    {"slug": "peripherals-and-gaming", "name": "Периферия и гейминг", "parent": None},

    {"slug": "computers", "name": "Компьютеры и ноутбуки", "parent": "computers-and-networks"},
    {"slug": "monitors-and-displays", "name": "Мониторы и дисплеи", "parent": "computers-and-networks"},
    {"slug": "network", "name": "Сетевое оборудование", "parent": "computers-and-networks"},
    {"slug": "storage", "name": "Накопители и носители", "parent": "computers-and-networks"},

    {"slug": "main-components", "name": "Основные компоненты", "parent": "components"},
    {"slug": "power-and-cases", "name": "Корпуса и питание", "parent": "components"},
    {"slug": "cooling-and-thermal", "name": "Охлаждение и термоматериалы", "parent": "components"},
    {"slug": "expansion", "name": "Платы расширения", "parent": "components"},

    {"slug": "input", "name": "Устройства ввода", "parent": "peripherals-and-gaming"},
    {"slug": "audio", "name": "Аудио", "parent": "peripherals-and-gaming"},
    {"slug": "gaming", "name": "Гейминг", "parent": "peripherals-and-gaming"},
    {"slug": "cameras", "name": "Камеры и стрим", "parent": "peripherals-and-gaming"},

    {"slug": "desktop-pc", "name": "Настольные ПК", "parent": "computers"},
    {"slug": "laptops", "name": "Ноутбуки", "parent": "computers"},
    {"slug": "mini-pc", "name": "Мини-ПК", "parent": "computers"},
    {"slug": "all-in-one", "name": "Моноблоки", "parent": "computers"},
    {"slug": "servers", "name": "Серверы", "parent": "computers"},

    {"slug": "monitors", "name": "Мониторы", "parent": "monitors-and-displays"},

    {"slug": "routers", "name": "Wi-Fi роутеры", "parent": "network"},
    {"slug": "switches", "name": "Коммутаторы и свичи", "parent": "network"},
    {"slug": "network-adapters", "name": "Сетевые адаптеры", "parent": "network"},

    {"slug": "ssd", "name": "SSD", "parent": "storage"},
    {"slug": "hdd", "name": "HDD", "parent": "storage"},
    {"slug": "external-drives", "name": "Внешние диски", "parent": "storage"},
    {"slug": "flash", "name": "Флеш-накопители", "parent": "storage"},

    {"slug": "processors", "name": "Процессоры", "parent": "main-components"},
    {"slug": "graphics-cards", "name": "Видеокарты", "parent": "main-components"},
    {"slug": "motherboards", "name": "Материнские платы", "parent": "main-components"},
    {"slug": "memory", "name": "Оперативная память", "parent": "main-components"},

    {"slug": "power-supplies", "name": "Блоки питания", "parent": "power-and-cases"},
    {"slug": "cases", "name": "Корпуса", "parent": "power-and-cases"},

    {"slug": "cooling", "name": "Системы охлаждения", "parent": "cooling-and-thermal"},
    {"slug": "thermal", "name": "Термопрокладки и пасты", "parent": "cooling-and-thermal"},

    {"slug": "sound-cards", "name": "Звуковые карты", "parent": "expansion"},
    {"slug": "capture-cards", "name": "Карты захвата", "parent": "expansion"},

    {"slug": "keyboards", "name": "Клавиатуры", "parent": "input"},
    {"slug": "mice", "name": "Мыши", "parent": "input"},
    {"slug": "gamepads", "name": "Геймпады и контроллеры", "parent": "input"},
    {"slug": "mousepads", "name": "Коврики для мыши", "parent": "input"},

    {"slug": "headsets", "name": "Наушники и гарнитуры", "parent": "audio"},
    {"slug": "speakers", "name": "Акустика и колонки", "parent": "audio"},
    {"slug": "microphones", "name": "Микрофоны", "parent": "audio"},

    {"slug": "gaming-chairs", "name": "Игровые кресла", "parent": "gaming"},
    {"slug": "gaming-desks", "name": "Игровые столы", "parent": "gaming"},

    {"slug": "webcams", "name": "Веб-камеры", "parent": "cameras"},

    {"slug": "other", "name": "Другое", "parent": "components"},
]

BRANDS = [
    "Intel", "AMD", "NVIDIA", "GeForce", "Radeon", "ASUS", "MSI", "Gigabyte", "Corsair", "Samsung",
    "Thermalright", "Kingston", "Crucial", "Seagate", "WD", "Western Digital", "ASRock", "NZXT",
    "Lian Li", "Noctua", "be quiet", "Cooler Master", "XFX", "Phanteks", "DeepCool", "Logitech", "Razer",
    "AOC", "LG", "Dell", "HP", "Acer", "Lenovo", "ASUS ROG", "Zotac", "Palit",
]

MATCH_RULES = {
    "desktop-pc": [r"системный блок", r"\bpc\b", r"desktop"],
    "laptops": [r"ноутбук", r"laptop"],
    "mini-pc": [r"mini\s?pc", r"мини[- ]?пк", r"nettop", r"nuc"],
    "all-in-one": [r"моноблок", r"all[- ]?in[- ]?one"],
    "servers": [r"сервер", r"\bserver\b"],
    "monitors": [r"монитор", r"\bmonitor\b", r"\bdisplay\b"],
    "routers": [r"роутер", r"\brouter\b", r"\bwi[- ]?fi\b", r"\bwifi\b"],
    "switches": [r"коммутатор", r"\bswitch\b"],
    "network-adapters": [r"сетев(ой|ая) адаптер", r"\bnic\b", r"\blan\b", r"\bethernet\b"],
    "ssd": [r"\bssd\b", r"\bnvme\b", r"m\.2"],
    "hdd": [r"\bhdd\b", r"жестк"],
    "external-drives": [r"внешн", r"external", r"portable"],
    "flash": [r"flash", r"usb", r"флеш", r"флэш"],
    "processors": [r"процессор", r"\bcpu\b", r"\bcore i\d", r"\bryzen\b"],
    "graphics-cards": [r"видеокарта", r"\bgpu\b", r"\brtx\b", r"\bgtx\b", r"radeon", r"geforce"],
    "motherboards": [r"материн", r"motherboard"],
    "memory": [r"\bddr", r"\bозу\b", r"\bram\b", r"память"],
    "power-supplies": [r"блок питания", r"\bpsu\b", r"power supply"],
    "cases": [r"корпус", r"\bcase\b", r"tower"],
    "cooling": [r"кулер", r"cooler", r"cooling", r"vent", r"fan", r"radiator", r"liquid", r"\baio\b"],
    "thermal": [r"термопроклад", r"термопаста", r"thermal pad", r"thermal paste"],
    "sound-cards": [r"sound card", r"звуков"],
    "capture-cards": [r"capture", r"захват", r"видеозахват"],
    "keyboards": [r"клавиатур", r"keyboard"],
    "mice": [r"\bмыш\b", r"\bmouse\b"],
    "gamepads": [r"геймпад", r"gamepad", r"controller"],
    "mousepads": [r"коврик", r"mousepad"],
    "headsets": [r"науш", r"headset", r"headphone"],
    "speakers": [r"колонк", r"speaker", r"акустик"],
    "microphones": [r"микрофон", r"microphone"],
    "gaming-chairs": [r"кресл", r"chair"],
    "gaming-desks": [r"игров(ой|ые) стол", r"\bdesk\b"],
    "webcams": [r"веб[- ]?кам", r"webcam"],
}

DEFAULT_CATEGORY_SLUG = "other"
