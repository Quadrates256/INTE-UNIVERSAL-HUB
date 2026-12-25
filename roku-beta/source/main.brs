sub Main()
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.SetMessagePort(port)

    scene = screen.CreateScene("HomeScene")
    appInfo = CreateObject("roAppInfo")
    contentId = appInfo.GetInfo("contentId")
    if contentId <> invalid
        scene.deepLinkContentId = contentId
    end if

    screen.Show()
    while true
        message = wait(0, port)
        if type(message) = "roSGScreenEvent" and message.IsScreenClosed()
            return
        end if
    end while
end sub
