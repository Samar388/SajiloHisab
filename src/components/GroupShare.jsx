import { useState } from 'react'

function GroupShare({ groupId, groupName }) {
    const [showQR, setShowQR] = useState(false)
    const [copied, setCopied] = useState(false)

    const shareUrl = `${window.location.origin}?join=${groupId}`

    // Simple QR code generation using QR Server API
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    const copyGroupCode = async () => {
        try {
            await navigator.clipboard.writeText(groupId)
        } catch (err) {
            console.error('Failed to copy group code:', err)
        }
    }

    const shareViaWhatsApp = () => {
        const message = `Join our expense group "${groupName}" on FairShare: ${shareUrl}`
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, '_blank')
    }

    const shareViaEmail = () => {
        const subject = `Join "${groupName}" expense group`
        const body = `Hi! Join our expense group "${groupName}" on FairShare to split bills together.\n\nClick here: ${shareUrl}\n\nOr use group code: ${groupId}`
        const emailUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        window.open(emailUrl)
    }

    return (
        <div className="group-share">
            <button
                className="share-btn"
                onClick={() => setShowQR(true)}
            >
                📤 Share Group
            </button>

            {showQR && (
                <div className="modal-overlay" onClick={() => setShowQR(false)}>
                    <div className="modal share-modal" onClick={(e) => e.stopPropagation()}>
                        <h3>Share "{groupName}"</h3>
                        <p>Invite friends to join your expense group</p>

                        <div className="qr-section">
                            <img
                                src={qrCodeUrl}
                                alt="QR Code"
                                className="qr-code"
                            />
                            <p>Scan QR code to join</p>
                        </div>

                        <div className="share-options">
                            <div className="url-section">
                                <label>Share Link:</label>
                                <div className="input-group">
                                    <input
                                        type="text"
                                        value={shareUrl}
                                        readOnly
                                        className="url-input"
                                    />
                                    <button
                                        className={`copy-btn ${copied ? 'copied' : ''}`}
                                        onClick={copyToClipboard}
                                    >
                                        {copied ? '✓' : '📋'}
                                    </button>
                                </div>
                            </div>

                            <div className="code-section">
                                <label>Group Code:</label>
                                <div className="group-code">
                                    <code>{groupId}</code>
                                    <button
                                        className="copy-code-btn"
                                        onClick={copyGroupCode}
                                        title="Copy group code"
                                    >
                                        📋
                                    </button>
                                </div>
                                <small>Share this code for manual joining</small>
                            </div>
                        </div>

                        <div className="share-methods">
                            <button
                                className="share-method whatsapp"
                                onClick={shareViaWhatsApp}
                            >
                                💬 WhatsApp
                            </button>
                            <button
                                className="share-method email"
                                onClick={shareViaEmail}
                            >
                                📧 Email
                            </button>
                        </div>

                        <button
                            className="close-btn"
                            onClick={() => setShowQR(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default GroupShare
