export function Footer() {
    return (
        <footer className="border-t border-border/40 py-12 bg-background">
            <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} Reconnect. All rights reserved.</p>
            </div>
        </footer>
    );
}
