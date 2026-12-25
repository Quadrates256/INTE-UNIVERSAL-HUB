sub init()
    m.top.functionName = "fetchManifest"
end sub

sub fetchManifest()
    transfer = CreateObject("roUrlTransfer")
    transfer.SetUrl(m.top.url)
    transfer.SetCertificatesFile("common:/certs/ca-bundle.crt")
    transfer.InitClientCertificates()
    transfer.AddHeader("Accept", "application/json")

    body = transfer.GetToString()
    responseCode = transfer.GetResponseCode()
    if responseCode < 200 or responseCode >= 300 or body = invalid
        m.top.result = { ok: false, message: "manifest request failed", status: responseCode }
        return
    end if

    manifest = ParseJson(body)
    if manifest = invalid or type(manifest) <> "roAssociativeArray"
        m.top.result = { ok: false, message: "manifest response is invalid" }
        return
    end if
    if manifest.fleet = invalid or type(manifest.fleet) <> "roAssociativeArray"
        m.top.result = { ok: false, message: "manifest fleet section is invalid" }
        return
    end if
    if manifest.fleet.mode <> "active" and manifest.fleet.mode <> "paused"
        m.top.result = { ok: false, message: "manifest response is invalid" }
        return
    end if

    m.top.result = {
        ok: true
        fleet: manifest.fleet
        platforms: manifest.platforms
        servicePrototypes: manifest.servicePrototypes
    }
end sub
