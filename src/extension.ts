// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import * as path from 'path';

let charliePanel: vscode.WebviewPanel | undefined;

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "charlie" is now active!');

	// Create Charlie overlay when extension activates
	createCharlieOverlay(context);

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('charlie.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from Charlie!');
	});

	// Command to toggle Charlie overlay
	const toggleDisposable = vscode.commands.registerCommand('charlie.toggle', () => {
		if (charliePanel) {
			charliePanel.dispose();
			charliePanel = undefined;
		} else {
			createCharlieOverlay(context);
		}
	});

	context.subscriptions.push(disposable, toggleDisposable);
}

function createCharlieOverlay(context: vscode.ExtensionContext) {
	// Create webview panel
	charliePanel = vscode.window.createWebviewPanel(
		'charlieOverlay',
		'Charlie',
		vscode.ViewColumn.One,
		{
			enableScripts: true,
			retainContextWhenHidden: true,
			localResourceRoots: [vscode.Uri.file(path.join(context.extensionPath, 'resources'))]
		}
	);

	// Get the GIF URI for the webview
	const gifUri = charliePanel.webview.asWebviewUri(
		vscode.Uri.file(path.join(context.extensionPath, 'resources', 'charlie.gif'))
	);

	// Set the HTML content
	charliePanel.webview.html = getWebviewContent(gifUri);

	// Handle panel disposal
	charliePanel.onDidDispose(() => {
		charliePanel = undefined;
	}, null, context.subscriptions);
}

function getWebviewContent(gifUri: vscode.Uri): string {
	return `
		<!DOCTYPE html>
		<html lang="en">
		<head>
			<meta charset="UTF-8">
			<meta name="viewport" content="width=device-width, initial-scale=1.0">
			<title>Charlie</title>
			<style>
				body {
					margin: 0;
					padding: 0;
					background: transparent;
					overflow: hidden;
					pointer-events: none;
				}
				
				.charlie-container {
					position: fixed;
					bottom: 20px;
					right: 20px;
					z-index: 9999;
					pointer-events: none;
				}
				
				.charlie-gif {
					width: 120px;
					height: auto;
					border-radius: 8px;
					box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
					opacity: 0.9;
					transition: opacity 0.3s ease;
				}
				
				.charlie-gif:hover {
					opacity: 1;
				}
				
				/* Make it slightly transparent when not focused */
				body:not(:focus-within) .charlie-gif {
					opacity: 0.7;
				}
			</style>
		</head>
		<body>
			<div class="charlie-container">
				<img src="${gifUri}" alt="Charlie" class="charlie-gif" />
			</div>
		</body>
		</html>
	`;
}

// This method is called when your extension is deactivated
export function deactivate() {}
