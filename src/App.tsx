import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [activeSection, setActiveSection] = useState('installation')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  // Theme toggle effect
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  useEffect(() => {
    const sections = document.querySelectorAll('.docs-section')
    
    const updateActiveLink = () => {
      let current = ''
      sections.forEach((section) => {
        const sectionTop = (section as HTMLElement).offsetTop
        if (window.scrollY >= sectionTop - 100) {
          current = section.getAttribute('id') || ''
        }
      })
      if (current) {
        setActiveSection(current)
      }
    }

    window.addEventListener('scroll', updateActiveLink)
    updateActiveLink()
    
    return () => window.removeEventListener('scroll', updateActiveLink)
  }, [])

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault()
    const target = document.querySelector(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <div className="background-pattern"></div>
      
      <div className="docs-container">
        {/* Sidebar Navigation */}
        <aside className="docs-sidebar">
          <div className="sidebar-header">
            <div className="header-actions">
              <a href="/" className="logo-link">
                <div className="logo-video-container small">
                  <video className="logo-video" autoPlay loop muted playsInline>
                    <source src="/media/graphon_logo.mp4" type="video/mp4" />
                  </video>
                </div>
                <svg className="logo-text-svg sidebar-logo" width="90" height="32" viewBox="0 0 122 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_119_68)">
                    <path d="M13.1225 30.9002C7.11849 30.9002 2.02625 27.0653 2.02625 19.301C2.02625 12.1656 7.02417 7.73341 13.2166 7.73341C18.5918 7.73341 22.6469 10.6882 23.4956 15.8434H18.8748C18.3404 13.2029 16.1086 11.4112 13.1538 11.4112C9.25608 11.4112 6.33274 14.4602 6.33274 19.301C6.33274 24.0476 9.09892 27.1909 13.4053 27.1909C16.8945 27.1909 19.1891 25.0848 19.4092 22.1302H12.588V18.7037H23.4013V30.6487H19.5349V27.6939C18.529 29.58 15.9515 30.9002 13.1225 30.9002Z" fill="currentColor"/>
                    <path d="M35.9022 17.9493C35.4306 17.8552 34.9277 17.7608 34.3306 17.7608C32.0359 17.7608 29.8983 19.7411 29.8983 24.6449V30.6487H25.9377V14.3345H29.8983V17.3207C30.6214 15.4661 32.8218 14.083 34.802 14.083C35.2735 14.083 35.5879 14.1145 35.9022 14.1773V17.9493Z" fill="currentColor"/>
                    <path d="M41.5348 30.9002C38.2342 30.9002 35.8453 28.9199 35.8453 26.185C35.8453 23.3245 37.9199 21.5642 41.5348 21.0928L44.8039 20.6527C45.6842 20.527 46.1241 20.0869 46.1241 19.364C46.1241 18.1695 44.9611 17.1636 43.0436 17.1636C41.2518 17.1636 39.9003 18.1066 39.7745 19.7726H35.9396C36.3167 16.2834 38.9573 14.083 43.0436 14.083C47.3501 14.083 50.0848 16.5348 50.0848 20.4012V26.1537C50.0848 27.0653 50.4306 27.4739 51.1222 27.4739C51.3107 27.4739 51.4993 27.4424 51.6251 27.4111V30.6487C51.2478 30.743 50.5249 30.8373 49.739 30.8373C48.073 30.8373 46.8472 30.0514 46.6585 28.5111C45.9356 29.9571 43.9552 30.9002 41.5348 30.9002ZM42.1949 27.8825C44.7411 27.8825 46.2184 26.0594 46.2184 23.6075V23.1361L42.1949 23.7962C40.5917 24.0476 39.806 24.802 39.806 25.9964C39.806 27.0966 40.7489 27.8825 42.1949 27.8825Z" fill="currentColor"/>
                    <path d="M52.9144 36.5268V14.3345H56.8751V16.252C57.7553 14.9632 59.5785 14.083 61.7159 14.083C66.3682 14.083 69.3543 17.5407 69.3543 22.4758C69.3543 27.4424 66.1795 30.9002 61.4331 30.9002C59.5156 30.9002 57.7867 30.1458 56.8751 28.9827V36.5268H52.9144ZM60.993 27.4739C63.5392 27.4739 65.2995 25.4935 65.2995 22.4758C65.2995 19.4897 63.5392 17.5094 60.993 17.5094C58.3839 17.5094 56.6236 19.4897 56.6236 22.4758C56.6236 25.4935 58.3839 27.4739 60.993 27.4739Z" fill="currentColor"/>
                    <path d="M71.1913 30.6487V7.73341H75.1521V16.8493C76.2208 15.1518 78.0754 14.083 80.3701 14.083C83.922 14.083 86.3111 16.4092 86.3111 19.9611V30.6487H82.3504V20.9042C82.3504 18.9552 81.1245 17.6037 79.2071 17.6037C76.6294 17.6037 75.1521 19.804 75.1521 23.5132V30.6487H71.1913Z" fill="currentColor"/>
                    <path d="M96.2737 30.9002C91.4328 30.9002 87.9437 27.3481 87.9437 22.4758C87.9437 17.635 91.4328 14.083 96.2737 14.083C101.083 14.083 104.604 17.635 104.604 22.4758C104.604 27.3481 101.083 30.9002 96.2737 30.9002ZM96.2737 27.4739C98.8198 27.4739 100.58 25.4306 100.58 22.4758C100.58 19.5211 98.7885 17.5094 96.2737 17.5094C93.6647 17.5094 91.9987 19.5525 91.9987 22.4758C91.9987 25.4306 93.6647 27.4739 96.2737 27.4739Z" fill="currentColor"/>
                    <path d="M106.426 30.6487V14.3345H110.386V16.8493C111.455 15.1832 113.31 14.083 115.604 14.083C119.125 14.083 121.513 16.4092 121.513 19.9611V30.6487H117.585V20.8728C117.585 18.9552 116.359 17.6037 114.441 17.6037C111.864 17.6037 110.386 19.804 110.386 23.4817V30.6487H106.426Z" fill="currentColor"/>
                  </g>
                  <defs>
                    <clipPath id="clip0_119_68">
                      <rect width="122" height="42" fill="white"/>
                    </clipPath>
                  </defs>
                </svg>
              </a>
              <button 
                className="theme-toggle" 
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                  </svg>
                )}
              </button>
            </div>
            <a href="/" className="get-api-key-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
              </svg>
              <span>Get your API Key</span>
            </a>
          </div>
          
          <nav className="sidebar-nav">
            <div className="nav-section">
              <h3 className="nav-section-title">Getting Started</h3>
              <ul className="nav-list">
                <li><a href="#installation" onClick={(e) => scrollToSection(e, '#installation')} className={`nav-link ${activeSection === 'installation' ? 'active' : ''}`}>Installation</a></li>
                <li><a href="#quick-start" onClick={(e) => scrollToSection(e, '#quick-start')} className={`nav-link ${activeSection === 'quick-start' ? 'active' : ''}`}>Quick Start</a></li>
                <li><a href="#full-example" onClick={(e) => scrollToSection(e, '#full-example')} className={`nav-link ${activeSection === 'full-example' ? 'active' : ''}`}>Full Example</a></li>
              </ul>
            </div>
            
            <div className="nav-section">
              <h3 className="nav-section-title">API Reference</h3>
              <ul className="nav-list">
                <li><a href="#graphon-client" onClick={(e) => scrollToSection(e, '#graphon-client')} className={`nav-link ${activeSection === 'graphon-client' ? 'active' : ''}`}>GraphonClient</a></li>
                <li><a href="#file-operations" onClick={(e) => scrollToSection(e, '#file-operations')} className={`nav-link ${activeSection === 'file-operations' ? 'active' : ''}`}>File Operations</a></li>
                <li><a href="#group-operations" onClick={(e) => scrollToSection(e, '#group-operations')} className={`nav-link ${activeSection === 'group-operations' ? 'active' : ''}`}>Group Operations</a></li>
                <li><a href="#convenience-methods" onClick={(e) => scrollToSection(e, '#convenience-methods')} className={`nav-link ${activeSection === 'convenience-methods' ? 'active' : ''}`}>Convenience Methods</a></li>
              </ul>
            </div>
            
            <div className="nav-section">
              <h3 className="nav-section-title">Data Models</h3>
              <ul className="nav-list">
                <li><a href="#file-object" onClick={(e) => scrollToSection(e, '#file-object')} className={`nav-link ${activeSection === 'file-object' ? 'active' : ''}`}>FileObject</a></li>
                <li><a href="#file-detail" onClick={(e) => scrollToSection(e, '#file-detail')} className={`nav-link ${activeSection === 'file-detail' ? 'active' : ''}`}>FileDetail</a></li>
                <li><a href="#group-detail" onClick={(e) => scrollToSection(e, '#group-detail')} className={`nav-link ${activeSection === 'group-detail' ? 'active' : ''}`}>GroupDetail</a></li>
                <li><a href="#query-response" onClick={(e) => scrollToSection(e, '#query-response')} className={`nav-link ${activeSection === 'query-response' ? 'active' : ''}`}>QueryResponse</a></li>
              </ul>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="docs-main">
          <article className="docs-content">
            {/* Hero Section */}
            <header className="docs-hero">
              <h1>Graphon Python Client</h1>
              <p className="hero-subtitle">Build knowledge graphs from your files and query them with natural language.</p>
            </header>

            {/* Installation */}
            <section id="installation" className="docs-section">
              <h2>Installation</h2>
              <p>Install the Graphon client using pip:</p>
              <pre className="code-block"><code>pip install graphon-client</code></pre>
              
              <p>Or install from the repository:</p>
              <pre className="code-block"><code>pip install -e ./src/graphon_client</code></pre>
            </section>

            {/* Quick Start */}
            <section id="quick-start" className="docs-section">
              <h2>Quick Start</h2>
              <p>Get started with Graphon in just a few lines of code:</p>
              
              <pre className="code-block"><code>{`import asyncio
from graphon_client import GraphonClient

async def main():
    # Initialize with your API key
    client = GraphonClient(api_key="your-api-key")
    
    # Upload files and create a knowledge graph
    group_id = await client.upload_process_and_create_group(
        file_paths=["document.pdf", "video.mp4"],
        group_name="My Knowledge Base"
    )
    
    # Query your knowledge graph
    response = await client.query_group(
        group_id=group_id,
        query="What are the main topics covered?"
    )
    
    print(response.answer)

asyncio.run(main())`}</code></pre>
            </section>

            {/* Full Example */}
            <section id="full-example" className="docs-section">
              <h2>Full Example</h2>
              <p>Here's a complete example showing the full workflow with error handling and progress tracking:</p>
              
              <pre className="code-block"><code>{`import asyncio
import os
from graphon_client import GraphonClient

# Configuration
API_KEY = "your-api-key-here"
FILE_LIST = [
    "path/to/video.mp4",
    "path/to/document.pdf",
]
GROUP_NAME = "My Test Group"
QUERY = "What is an atom?"

async def main():
    client = GraphonClient(api_key=API_KEY)
    
    print(f"Starting upload and processing for {len(FILE_LIST)} files...")

    try:
        # Step 1: Upload and process files
        file_objects = await client.upload_and_process_files(
            file_paths=FILE_LIST,
            poll_until_complete=True,
        )

        successful_files = [f for f in file_objects if f.processing_status == "SUCCESS"]
        failed_files = [f for f in file_objects if f.processing_status == "FAILURE"]

        if failed_files:
            print(f"{len(failed_files)} file(s) failed to process:")
            for f in failed_files:
                print(f"  - {f.file_name}: {f.error_message}")

        if not successful_files:
            print("No files processed successfully. Cannot create group.")
            return

        # Step 2: Create a group with successfully processed files
        print(f"Creating group with {len(successful_files)} files...")
        successful_file_ids = [f.file_id for f in successful_files]
        group_id = await client.create_group(
            file_ids=successful_file_ids,
            group_name=GROUP_NAME,
            wait_for_ready=True,
        )
        print(f"Successfully created group with ID: {group_id}")

        # Step 3: Query the group
        print(f"Querying group '{GROUP_NAME}'...")
        print(f"Query: {QUERY}")

        query_response = await client.query_group(
            group_id, 
            QUERY, 
            return_source_data=True
        )

        # Step 4: Print results
        print("=" * 50)
        print(f"Answer: {query_response.answer}")
        print("\\nSources:")
        for source in query_response.sources:
            node_type = source.get("node_type", "N/A")
            print(f"  - Type: {node_type}")
            if node_type == "video":
                print(f"    Video: {source.get('video_name')}")
                print(f"    Time: {source.get('start_time')}-{source.get('end_time')}")
            elif node_type == "document":
                print(f"    PDF: {source.get('pdf_name')}, Page: {source.get('page_num')}")
            elif node_type == "image":
                print(f"    Image: {source.get('image_name')}")

    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    asyncio.run(main())`}</code></pre>
            </section>

            {/* API Reference: GraphonClient */}
            <section id="graphon-client" className="docs-section">
              <h2>GraphonClient</h2>
              <p>The main client class for interacting with the Graphon API.</p>
              
              <div className="method-card">
                <h3 className="method-name">__init__</h3>
                <pre className="method-signature"><code>GraphonClient(api_key: str)</code></pre>
                <p className="method-description">Initialize the Graphon client with your API key.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>api_key</code></td>
                      <td><code>str</code></td>
                      <td>Your Graphon API key (obtained from signup)</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Example</h4>
                <pre className="code-block"><code>client = GraphonClient(api_key="lgo_your_api_key_here")</code></pre>
              </div>
            </section>

            {/* File Operations */}
            <section id="file-operations" className="docs-section">
              <h2>File Operations</h2>
              
              <div className="method-card">
                <h3 className="method-name">upload_and_process_files</h3>
                <pre className="method-signature"><code>{`async upload_and_process_files(
    file_paths: List[str],
    poll_until_complete: bool = True,
    timeout: int = 1800,
    poll_interval: int = 3,
    on_progress: Optional[callable] = None
) -> List[FileObject]`}</code></pre>
                <p className="method-description">Upload and process multiple files. This is the main method for getting files into Graphon.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_paths</code></td>
                      <td><code>List[str]</code></td>
                      <td>List of local file paths to upload</td>
                    </tr>
                    <tr>
                      <td><code>poll_until_complete</code></td>
                      <td><code>bool</code></td>
                      <td>If True, waits for all files to finish processing (default: True)</td>
                    </tr>
                    <tr>
                      <td><code>timeout</code></td>
                      <td><code>int</code></td>
                      <td>Maximum time to wait per file in seconds (default: 1800)</td>
                    </tr>
                    <tr>
                      <td><code>poll_interval</code></td>
                      <td><code>int</code></td>
                      <td>Time between status checks in seconds (default: 3)</td>
                    </tr>
                    <tr>
                      <td><code>on_progress</code></td>
                      <td><code>Optional[callable]</code></td>
                      <td>Callback function <code>(step: str, current: int, total: int)</code></td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>List[FileObject]</code> — List of file objects with <code>file_id</code>, <code>file_name</code>, <code>processing_status</code>, and <code>error_message</code>.</p>

                <h4>Supported File Types</h4>
                <ul className="file-types-list">
                  <li><strong>Video:</strong> mp4, mov, avi, mkv, webm</li>
                  <li><strong>Document:</strong> pdf, doc, docx, txt</li>
                  <li><strong>Image:</strong> jpg, jpeg, png, gif, webp</li>
                </ul>

                <h4>Example</h4>
                <pre className="code-block"><code>{`file_objects = await client.upload_and_process_files(
    file_paths=["video.mp4", "document.pdf"],
    poll_until_complete=True
)

for f in file_objects:
    print(f"{f.file_name}: {f.processing_status}")`}</code></pre>
              </div>

              <div className="method-card">
                <h3 className="method-name">list_files</h3>
                <pre className="method-signature"><code>{`async list_files(
    status_filter: Optional[str] = None,
    file_type: Optional[str] = None
) -> List[FileDetail]`}</code></pre>
                <p className="method-description">List all files for the authenticated user.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>status_filter</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Filter by processing status (UNPROCESSED, PROCESSING, SUCCESS, FAILURE)</td>
                    </tr>
                    <tr>
                      <td><code>file_type</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Filter by file type (video, document, image)</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>List[FileDetail]</code> — List of detailed file objects.</p>

                <h4>Example</h4>
                <pre className="code-block"><code>{`files = await client.list_files(status_filter="SUCCESS")
for f in files:
    print(f"{f.file_name} ({f.file_type}): {f.processing_status}")`}</code></pre>
              </div>

              <div className="method-card">
                <h3 className="method-name">poll_file_until_complete</h3>
                <pre className="method-signature"><code>{`async poll_file_until_complete(
    file_id: str,
    timeout: int = 1800,
    poll_interval: int = 3,
    on_progress: Optional[callable] = None
) -> FileDetail`}</code></pre>
                <p className="method-description">Poll a file until processing completes (SUCCESS or FAILURE).</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_id</code></td>
                      <td><code>str</code></td>
                      <td>The file ID to poll</td>
                    </tr>
                    <tr>
                      <td><code>timeout</code></td>
                      <td><code>int</code></td>
                      <td>Maximum time to wait in seconds (default: 1800)</td>
                    </tr>
                    <tr>
                      <td><code>poll_interval</code></td>
                      <td><code>int</code></td>
                      <td>Time between polls in seconds (default: 3)</td>
                    </tr>
                    <tr>
                      <td><code>on_progress</code></td>
                      <td><code>Optional[callable]</code></td>
                      <td>Callback function <code>(status: str)</code> called on each poll</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>FileDetail</code> — File detail object with final status.</p>

                <h4>Raises</h4>
                <p><code>Exception</code> — If processing fails or times out.</p>
              </div>
            </section>

            {/* Group Operations */}
            <section id="group-operations" className="docs-section">
              <h2>Group Operations</h2>
              
              <div className="method-card">
                <h3 className="method-name">create_group</h3>
                <pre className="method-signature"><code>{`async create_group(
    file_ids: List[str],
    group_name: str,
    wait_for_ready: bool = False,
    timeout: int = 3600,
    poll_interval: int = 5,
    on_progress: Optional[callable] = None
) -> str`}</code></pre>
                <p className="method-description">Create a group (knowledge graph) from processed files.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_ids</code></td>
                      <td><code>List[str]</code></td>
                      <td>List of file IDs (must all have processing_status=SUCCESS)</td>
                    </tr>
                    <tr>
                      <td><code>group_name</code></td>
                      <td><code>str</code></td>
                      <td>Name for the group</td>
                    </tr>
                    <tr>
                      <td><code>wait_for_ready</code></td>
                      <td><code>bool</code></td>
                      <td>If True, waits for graph building to complete (default: False)</td>
                    </tr>
                    <tr>
                      <td><code>timeout</code></td>
                      <td><code>int</code></td>
                      <td>Maximum time to wait for graph building in seconds (default: 3600)</td>
                    </tr>
                    <tr>
                      <td><code>poll_interval</code></td>
                      <td><code>int</code></td>
                      <td>Time between status checks in seconds (default: 5)</td>
                    </tr>
                    <tr>
                      <td><code>on_progress</code></td>
                      <td><code>Optional[callable]</code></td>
                      <td>Callback function <code>(status: str)</code> for progress updates</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>str</code> — The group ID.</p>

                <h4>Example</h4>
                <pre className="code-block"><code>{`group_id = await client.create_group(
    file_ids=["file_id_1", "file_id_2"],
    group_name="Research Papers",
    wait_for_ready=True
)`}</code></pre>
              </div>

              <div className="method-card">
                <h3 className="method-name">query_group</h3>
                <pre className="method-signature"><code>{`async query_group(
    group_id: str,
    query: str,
    return_source_data: bool = False
) -> QueryResponse`}</code></pre>
                <p className="method-description">Query a group's unified knowledge graph with natural language.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>group_id</code></td>
                      <td><code>str</code></td>
                      <td>The group ID to query</td>
                    </tr>
                    <tr>
                      <td><code>query</code></td>
                      <td><code>str</code></td>
                      <td>Natural language query</td>
                    </tr>
                    <tr>
                      <td><code>return_source_data</code></td>
                      <td><code>bool</code></td>
                      <td>If True, include text content for documents and time-limited signed URLs for images/videos (default: False)</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>QueryResponse</code> — Response containing the answer and sources.</p>

                <h4>Example</h4>
                <pre className="code-block"><code>{`response = await client.query_group(
    group_id="grp_abc123",
    query="What are the key findings?",
    return_source_data=True
)

print(f"Answer: {response.answer}")
for source in response.sources:
    print(f"  Source: {source}")`}</code></pre>
              </div>

              <div className="method-card">
                <h3 className="method-name">list_groups</h3>
                <pre className="method-signature"><code>{`async list_groups() -> List[GroupListItem]`}</code></pre>
                <p className="method-description">List all groups for the authenticated user.</p>

                <h4>Returns</h4>
                <p><code>List[GroupListItem]</code> — List of group summary objects.</p>

                <h4>Example</h4>
                <pre className="code-block"><code>{`groups = await client.list_groups()
for g in groups:
    print(f"{g.group_name}: {g.file_count} files, status: {g.graph_status}")`}</code></pre>
              </div>

              <div className="method-card">
                <h3 className="method-name">get_group_status</h3>
                <pre className="method-signature"><code>{`async get_group_status(group_id: str) -> GroupDetail`}</code></pre>
                <p className="method-description">Get the current status of a group.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>group_id</code></td>
                      <td><code>str</code></td>
                      <td>The group ID</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>GroupDetail</code> — Detailed group information.</p>
              </div>

              <div className="method-card">
                <h3 className="method-name">poll_group_until_ready</h3>
                <pre className="method-signature"><code>{`async poll_group_until_ready(
    group_id: str,
    timeout: int = 3600,
    poll_interval: int = 5,
    on_progress: Optional[callable] = None
) -> GroupDetail`}</code></pre>
                <p className="method-description">Poll a group until graph building completes (ready or failed).</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>group_id</code></td>
                      <td><code>str</code></td>
                      <td>The group ID to poll</td>
                    </tr>
                    <tr>
                      <td><code>timeout</code></td>
                      <td><code>int</code></td>
                      <td>Maximum time to wait in seconds (default: 3600)</td>
                    </tr>
                    <tr>
                      <td><code>poll_interval</code></td>
                      <td><code>int</code></td>
                      <td>Time between polls in seconds (default: 5)</td>
                    </tr>
                    <tr>
                      <td><code>on_progress</code></td>
                      <td><code>Optional[callable]</code></td>
                      <td>Callback function <code>(status: str)</code> called on each poll</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>GroupDetail</code> — Group detail object with final status.</p>

                <h4>Raises</h4>
                <p><code>Exception</code> — If graph building fails or times out.</p>
              </div>
            </section>

            {/* Convenience Methods */}
            <section id="convenience-methods" className="docs-section">
              <h2>Convenience Methods</h2>
              
              <div className="method-card">
                <h3 className="method-name">upload_process_and_create_group</h3>
                <pre className="method-signature"><code>{`async upload_process_and_create_group(
    file_paths: List[str],
    group_name: str,
    on_progress: Optional[callable] = None
) -> str`}</code></pre>
                <p className="method-description">One-shot method: Upload files, process them, and create a group. This is the simplest way to create a knowledge base from files.</p>
                
                <h4>Parameters</h4>
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_paths</code></td>
                      <td><code>List[str]</code></td>
                      <td>List of local file paths</td>
                    </tr>
                    <tr>
                      <td><code>group_name</code></td>
                      <td><code>str</code></td>
                      <td>Name for the group</td>
                    </tr>
                    <tr>
                      <td><code>on_progress</code></td>
                      <td><code>Optional[callable]</code></td>
                      <td>Callback function <code>(step: str, current: int, total: int)</code></td>
                    </tr>
                  </tbody>
                </table>

                <h4>Returns</h4>
                <p><code>str</code> — The group ID.</p>

                <h4>Example</h4>
                <pre className="code-block"><code>{`# Simplest way to get started
group_id = await client.upload_process_and_create_group(
    file_paths=["lecture.mp4", "notes.pdf", "diagram.png"],
    group_name="Course Materials"
)

# Now query your knowledge graph
response = await client.query_group(group_id, "Summarize the main concepts")`}</code></pre>
              </div>
            </section>

            {/* Data Models */}
            <section id="file-object" className="docs-section">
              <h2>Data Models</h2>
              
              <div className="method-card">
                <h3 className="method-name">FileObject</h3>
                <p className="method-description">Represents a file in the Graphon system (summary view).</p>
                
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_id</code></td>
                      <td><code>str</code></td>
                      <td>Unique file identifier</td>
                    </tr>
                    <tr>
                      <td><code>file_name</code></td>
                      <td><code>str</code></td>
                      <td>Original file name</td>
                    </tr>
                    <tr>
                      <td><code>file_type</code></td>
                      <td><code>str</code></td>
                      <td>Type of file (video, document, image)</td>
                    </tr>
                    <tr>
                      <td><code>processing_status</code></td>
                      <td><code>str</code></td>
                      <td>UNPROCESSED, PROCESSING, SUCCESS, or FAILURE</td>
                    </tr>
                    <tr>
                      <td><code>error_message</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Error details if processing failed</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section id="file-detail" className="docs-section">
              <div className="method-card">
                <h3 className="method-name">FileDetail</h3>
                <p className="method-description">Detailed file information from the API.</p>
                
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>file_id</code></td>
                      <td><code>str</code></td>
                      <td>Unique file identifier</td>
                    </tr>
                    <tr>
                      <td><code>user_id</code></td>
                      <td><code>str</code></td>
                      <td>Owner's user ID</td>
                    </tr>
                    <tr>
                      <td><code>file_name</code></td>
                      <td><code>str</code></td>
                      <td>Original file name</td>
                    </tr>
                    <tr>
                      <td><code>file_type</code></td>
                      <td><code>str</code></td>
                      <td>Type of file (video, document, image)</td>
                    </tr>
                    <tr>
                      <td><code>file_size_bytes</code></td>
                      <td><code>int</code></td>
                      <td>File size in bytes</td>
                    </tr>
                    <tr>
                      <td><code>file_gcs_location</code></td>
                      <td><code>str</code></td>
                      <td>Cloud storage location</td>
                    </tr>
                    <tr>
                      <td><code>processing_status</code></td>
                      <td><code>str</code></td>
                      <td>Current processing status</td>
                    </tr>
                    <tr>
                      <td><code>processing_start_time</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>When processing started</td>
                    </tr>
                    <tr>
                      <td><code>error_message</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Error details if failed</td>
                    </tr>
                    <tr>
                      <td><code>metadata</code></td>
                      <td><code>Optional[Dict]</code></td>
                      <td>Additional metadata</td>
                    </tr>
                    <tr>
                      <td><code>created_at</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Creation timestamp</td>
                    </tr>
                    <tr>
                      <td><code>updated_at</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Last update timestamp</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section id="group-detail" className="docs-section">
              <div className="method-card">
                <h3 className="method-name">GroupDetail</h3>
                <p className="method-description">Detailed group information from the API.</p>
                
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>group_id</code></td>
                      <td><code>str</code></td>
                      <td>Unique group identifier</td>
                    </tr>
                    <tr>
                      <td><code>user_id</code></td>
                      <td><code>str</code></td>
                      <td>Owner's user ID</td>
                    </tr>
                    <tr>
                      <td><code>group_name</code></td>
                      <td><code>str</code></td>
                      <td>Name of the group</td>
                    </tr>
                    <tr>
                      <td><code>file_ids</code></td>
                      <td><code>List[str]</code></td>
                      <td>IDs of files in the group</td>
                    </tr>
                    <tr>
                      <td><code>graph_status</code></td>
                      <td><code>str</code></td>
                      <td>pending, building, ready, or failed</td>
                    </tr>
                    <tr>
                      <td><code>graph_gcs_location</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Cloud storage location for the graph</td>
                    </tr>
                    <tr>
                      <td><code>graph_job_id</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Background job ID for graph building</td>
                    </tr>
                    <tr>
                      <td><code>metadata</code></td>
                      <td><code>Optional[Dict]</code></td>
                      <td>Additional metadata</td>
                    </tr>
                    <tr>
                      <td><code>created_at</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Creation timestamp</td>
                    </tr>
                    <tr>
                      <td><code>updated_at</code></td>
                      <td><code>Optional[str]</code></td>
                      <td>Last update timestamp</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section id="query-response" className="docs-section">
              <div className="method-card">
                <h3 className="method-name">QueryResponse</h3>
                <p className="method-description">Response from querying a group's unified graph.</p>
                
                <table className="params-table">
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Type</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>answer</code></td>
                      <td><code>str</code></td>
                      <td>The generated answer to your query</td>
                    </tr>
                    <tr>
                      <td><code>sources</code></td>
                      <td><code>List[Dict]</code></td>
                      <td>Source documents/segments that informed the answer</td>
                    </tr>
                    <tr>
                      <td><code>attention_nodes</code></td>
                      <td><code>List[Dict]</code></td>
                      <td>Graph nodes with attention scores showing relevance</td>
                    </tr>
                  </tbody>
                </table>

                <h4>Source Object Fields</h4>
                <p>Each source in <code>sources</code> contains:</p>
                <ul className="source-fields-list">
                  <li><code>node_type</code>: "video", "document", or "image"</li>
                  <li>For <strong>video</strong>: <code>video_name</code>, <code>start_time</code>, <code>end_time</code>, <code>time_limited_url</code></li>
                  <li>For <strong>document</strong>: <code>pdf_name</code>, <code>page_num</code>, <code>text</code></li>
                  <li>For <strong>image</strong>: <code>image_name</code>, <code>time_limited_url</code></li>
                </ul>
              </div>
            </section>

            {/* Footer */}
            <footer className="docs-footer">
              <p>© 2025 Graphon. All rights reserved.</p>
            </footer>
          </article>
        </main>
      </div>
    </>
  )
}

export default App
