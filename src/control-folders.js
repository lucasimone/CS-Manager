// Look up an existing store before creating one so an older annual folder
// never acquires two independently edited copies of the same history.
const controlFolders=(()=>{
  const name='CS-Manager-config';
  async function optional(operation){
    try{return await operation()}catch(error){if(error.name==='NotFoundError')return null;throw error}
  }
  function config(root,create=false){
    return create?root.getDirectoryHandle(name,{create:true}):optional(()=>root.getDirectoryHandle(name));
  }
  async function parent(root,entry,kind,create){
    const configured=await config(root);
    const lookup=dir=>optional(()=>kind==='file'?dir.getFileHandle(entry):dir.getDirectoryHandle(entry));
    if(configured&&await lookup(configured))return configured;
    if(await lookup(root))return root;
    return configured||(create?await config(root,true):root);
  }
  async function group(root,entry,create=false){
    const dir=await parent(root,entry,'directory',create);
    return dir.getDirectoryHandle(entry,{create});
  }
  return {name,config,group,archiveParent:(root,create)=>parent(root,'CS-Manager-controls.json','file',create)};
})();
