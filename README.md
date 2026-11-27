## Install

```
sudo apt update && sudo apt install -y nodejs screen
```
```
git clone https://github.com/IKSANNURPADILLAH/bridge && cd bridge
```
## Edit file .env dan sesuaikan kebutuhan lalu save
```
nano .env
```
## Jalankan script
```
sudo screen -dmS 443 node main.js
```
## STOP script/screen
```
screen -XS 443 quit
```
## Mode detached saat dalam screen
```
Ctrl + a
```

```
d
```
