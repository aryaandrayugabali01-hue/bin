# Run 421 exact-head restore rehearsal request
candidate_branch=qa/gate0-v11-12-symbol-contract-20261222-run10
candidate_commit=workflow event github.sha; exact candidate restore and twelve-symbol/audit schema verification
operation=read-only production D1 export followed by isolated local restore and verification
production_writes=false
worker_deployment=false
