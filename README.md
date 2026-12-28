# WatChat-Client-Web
Sample web client for WatChat, an standalone WatchParty focused on high security & anonymity. Supporting fully custom text, voice and video chat.

### Gevent runtime logs
If you are aiming to run the app directly using VS Code, you can create the file below to set the environment's `GEVENT_SUPPORT` variable to `True`.

`.vscode/launch.json`:

```
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python Debugger: Current File",
            "type": "debugpy",
            "request": "launch",
            "program": "${file}",
            "console": "integratedTerminal",
            "env": {
                "GEVENT_SUPPORT": "True"
            },
        }
    ]
}
```