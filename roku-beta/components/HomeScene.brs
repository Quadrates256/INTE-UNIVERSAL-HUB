sub init()
    m.fleetStatus = m.top.findNode("fleetStatus")
    m.updatedAt = m.top.findNode("updatedAt")
    m.routeTitle = m.top.findNode("routeTitle")
    m.routeBody = m.top.findNode("routeBody")
    m.serviceStatus = m.top.findNode("serviceStatus")
    m.navigation = m.top.findNode("navigation")
    m.navigation.buttons = ["Overview", "Platforms", "Services", "Refresh status"]
    m.navigation.ObserveField("buttonSelected", "onButtonSelected")
    m.top.ObserveField("deepLinkContentId", "onDeepLinkChanged")
    m.routeIndex = 0
    m.navigation.SetFocus(true)
    requestManifest()
end sub

sub requestManifest()
    task = CreateObject("roSGNode", "ManifestTask")
    task.url = "https://raw.githubusercontent.com/Quadrates256/INTE-UNIVERSAL-CLOUD-OF-RECORD/main/CLOUD-MANIFEST.json"
    m.manifestTask = task
    task.ObserveField("result", "onManifestResult")
    task.control = "RUN"
end sub

sub onManifestResult(event as Object)
    result = event.GetData()
    if result = invalid or result.ok <> true
        m.platforms = invalid
        m.fleetMode = invalid
        m.fleetStatus.text = "CONTROL PLANE UNAVAILABLE"
        m.fleetStatus.color = "0xFF8A80FF"
        m.updatedAt.text = "Showing no live state. Check network and retry."
        m.routeTitle.text = "STATUS UNAVAILABLE"
        m.routeBody.text = "The canonical manifest could not be read. Refresh to retry."
        m.serviceStatus.text = "Status is read-only. No account or financial data is requested."
        return
    end if

    fleet = result.fleet
    mode = fleet.mode
    m.fleetMode = mode
    m.maintenanceMessage = fleet.maintenanceMessage
    if m.maintenanceMessage = invalid or m.maintenanceMessage = ""
        m.maintenanceMessage = "The owner temporarily paused the fleet."
    end if
    m.platforms = result.platforms
    if m.platforms = invalid then m.platforms = []
    if mode = "active"
        m.fleetStatus.text = "FLEET ACTIVE"
        m.fleetStatus.color = "0x78E08FFF"
    else
        m.fleetStatus.text = "FLEET PAUSED"
        m.fleetStatus.color = "0xFF8A80FF"
    end if

    m.updatedAt.text = "Source: INTE-UNIVERSAL-CLOUD-OF-RECORD · Read-only configuration"
    services = result.servicePrototypes
    deviceStatus = "not-configured"
    walletStatus = "prototype-not-connected"
    if services <> invalid
        if services.deviceStatus <> invalid then deviceStatus = services.deviceStatus
        if services.walletNodeStatus <> invalid then walletStatus = services.walletNodeStatus
    end if
    m.serviceStatus.text = "Device telemetry: " + deviceStatus + chr(10) + "Wallet node: " + walletStatus
    renderRoute()
end sub

sub onButtonSelected(event as Object)
    index = event.GetData()
    if index = invalid then return
    if index = 3
        if m.manifestTask <> invalid and m.manifestTask.control = "RUN" then return
        m.fleetStatus.text = "REFRESHING..."
        m.fleetStatus.color = "0xFFFFFFFF"
        requestManifest()
        return
    end if
    m.routeIndex = index
    renderRoute()
end sub

sub onDeepLinkChanged(event as Object)
    contentId = event.GetData()
    if contentId = invalid then return
    routeIndex = routeForContentId(contentId)
    if routeIndex >= 0 and routeIndex <= 2
        m.routeIndex = routeIndex
        m.navigation.buttonFocused = routeIndex
        renderRoute()
    end if
end sub

function routeForContentId(contentId as String) as Integer
    normalized = LCase(contentId)
    if normalized = "overview" or normalized = "home" then return 0
    if normalized = "platforms" then return 1
    if normalized = "services" or normalized = "status" then return 2
    return -1
end function

sub renderRoute()
    if m.routeIndex = 1
        m.routeTitle.text = "PLATFORMS"
        if m.platforms = invalid
            m.routeBody.text = "Platform status is unavailable until the central manifest can be read."
            return
        end if
        platformText = ""
        shown = 0
        for each platform in m.platforms
            if platform <> invalid and shown < 4
                if platformText <> "" then platformText = platformText + chr(10)
                platformText = platformText + platform.name + ": " + UCase(platform.status)
                shown = shown + 1
            end if
        end for
        if shown < 1 then platformText = "No platform entries are registered."
        m.routeBody.text = platformText
    else if m.routeIndex = 2
        m.routeTitle.text = "SERVICE STATUS"
        m.routeBody.text = "Device probes and radio/TV health checks are not configured. Wallet-node status remains prototype-only. No balances, transfers, or financial actions are available."
    else
        m.routeTitle.text = "OVERVIEW"
        if m.fleetMode = "paused"
            m.routeBody.text = "FLEET PAUSED: " + m.maintenanceMessage
        else
            m.routeBody.text = "A read-only Roku companion for the INTE Universal Hub. The Cloud-of-Record manifest remains the single source of configuration."
        end if
    end if
end sub
