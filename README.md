# AvariGate

> **Next-generation anti-censorship desktop & mobile client with polymorphic multi-protocol core.**

🌐 **Официальный сайт и загрузка:** [https://ostkost.github.io/avari-gate/](https://ostkost.github.io/avari-gate/)  
📦 **Все публичные релизы:** [GitHub Releases](https://github.com/OstKost/avari-gate/releases)

## Лендинг

GitHub Pages публикует `index.html`, `css/`, `js/` и `assets/` из корня ветки `main`. Для локального предпросмотра запустите `python3 -m http.server 8765` в корне этого репозитория и откройте <http://localhost:8765/>.

---

## О проекте

**AvariGate** — кроссплатформенный VPN/прокси клиент нового поколения с усиленной защитой от DPI и блокировок:

- **Desktop (macOS / Linux / Windows):** Tauri v2 + Rust, разделение привилегий через системный launchd helper / Polkit daemon.
- **Android:** Нативный Jetpack Compose + Kotlin, per-app split tunneling, сканер QR-кодов (CameraX + ZXing), адаптивные темы.
- **Ядро:** Высокопроизводительное сетевое ядро на базе `mbox` с полной поддержкой TUN-интерфейса и протоколов обхода цензуры.
- **Сервер (mieru-admin):** Легковесный менеджер для Linux с удобным TUI-мастером первичной настройки, REST API и автоматическим экспортом клиентских конфигов с QR-кодами в консоли.

---

## Поддерживаемые протоколы

1. **Mieru (v3.38.0):** Продвинутый транспорт поверх TCP/UDP с маскировкой под случайный трафик и стойкостью к активному зондированию.
2. **AmneziaWG (v3.1):** WireGuard с полноразмерной рандомизацией заголовков и защитой от эвристического анализа (`Jc`, `S1–S4`, `H1–H4`, `I1–I5`).
3. **Hysteria 2:** Скоростной транспорт на базе модифицированного протокола QUIC с собственным контролем перегрузок против потерь пакетов.

---

## Загрузка последнего релиза (v1.8.1)

| Платформа | Файл | Описание |
|---|---|---|
| **macOS (Apple Silicon)** | [AvariGate-1.8.1-macos-arm64.dmg](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-macos-arm64.dmg) | Официальная сборка macOS (M1–M4) |
| **Windows 10 / 11** | [AvariGate-1.8.1-windows-x64-setup.exe](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-windows-x64-setup.exe) | Установщик Windows (64-bit) |
| **Ubuntu 24.04** | [AvariGate-1.8.1-linux-ubuntu-24.04-amd64.deb](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-linux-ubuntu-24.04-amd64.deb) | Пакет для Ubuntu 24.04 LTS (x86_64) |
| **Debian 13** | [AvariGate-1.8.1-linux-debian-13-amd64.deb](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-linux-debian-13-amd64.deb) | Пакет для Debian 13 (x86_64) |
| **Arch Linux** | [AvariGate-1.8.1-linux-arch-x86_64.pkg.tar.zst](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-linux-arch-x86_64.pkg.tar.zst) | Пакет для Arch Linux (x86_64) |
| **Android 8.0+** | [AvariGate-1.8.1-android-universal.apk](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/AvariGate-1.8.1-android-universal.apk) | APK-пакет для Android (ARM64 и x86_64) |
| **Хеши всех файлов** | [SHA256SUMS](https://github.com/OstKost/avari-gate/releases/download/v1.8.1/SHA256SUMS) | Проверка целостности сборок |

Серверный менеджер выпускается отдельно и не входит в клиентские пакеты.

---

## Проверка контрольных сумм

Для проверки скачанных дистрибутивов выполните:

```bash
sha256sum -c SHA256SUMS
# или на macOS:
shasum -a 256 -c SHA256SUMS
```

---

## Обратная связь и багрепорты

Если у вас возникли вопросы, ошибки подключения или предложения по улучшению интерфейса, пожалуйста, создайте обращение в разделе [Issues](https://github.com/OstKost/avari-gate/issues).

---

## Лицензия

Проект распространяется под лицензией [GNU General Public License v3.0](LICENSE).
